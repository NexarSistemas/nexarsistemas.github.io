const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");

test("el frontend del portal usa Auth y consultas RLS con campos permitidos", () => {
  const script = read("vendedores/js/portal-vendedor.js");
  assert.match(script, /auth\.signInWithPassword/);
  assert.match(script, /auth\.signOut/);
  assert.match(script, /auth\.resetPasswordForEmail/);
  assert.match(script, /auth\.updateUser/);
  assert.match(script, /from\("perfiles"\)/);
  assert.match(script, /from\("vendedores"\)/);
  assert.match(script, /from\("licencias"\)/);
  assert.match(script, /from\("comisiones"\)/);
  assert.match(script, /const PROFILE_FIELDS = "id,codigo_vendedor,email,telefono,alias_cbu"/);
  assert.match(script, /const LICENSE_FIELDS = "license_key,producto,usuario,plan,plan_vendido,expira,created_at"/);
  assert.match(script, /const COMMISSION_FIELDS = "tipo,producto,license_key,monto,estado,created_at,paid_at"/);
});

test("el frontend del portal no llama autenticación, sesión ni RPC legacy", () => {
  const vendorRoot = path.join(root, "vendedores");
  for (const file of fs.readdirSync(vendorRoot, { recursive: true }).filter((name) => /\.(?:html|js)$/.test(name))) {
    const content = read(path.join("vendedores", file));
    assert.doesNotMatch(content, /portal-host\.js|\.netlify\/functions|session_token|portal_dashboard_vendedor|password_hash|password_change_required|ultimo_login|service_role|PORTAL_VENDOR_RPC_SECRET/, file);
    // Los IDs de formularios HTML terminan en -form o -submit.
    assert.doesNotMatch(content, /(["'\x60])portal-(?:login-vendedor|update-profile|change-password|password-recovery)\1/, file);
  }
});

function makeElement(id, value = "") {
  const listeners = {};
  return {
    id,
    value,
    hidden: false,
    disabled: false,
    textContent: "",
    className: "",
    dataset: {},
    listeners,
    addEventListener(type, listener) { listeners[type] = listener; },
    reset() {},
  };
}

async function loadPortal({ page, client, elements, search = "", pathname = "/vendedores/login.html" }) {
  const document = {
    body: { dataset: { portalPage: page }, classList: { add() {}, remove() {} } },
    getElementById(id) { return elements.get(id) || null; },
    addEventListener(type, listener) { if (type === "DOMContentLoaded") this.ready = listener; },
    querySelectorAll() { return []; },
  };
  const window = {
    NEXAR_SUPABASE_CONFIG: { url: "https://example.supabase.co", anonKey: "anon-key" },
    supabase: { createClient() { return client; } },
    location: { search, href: "", origin: "https://example.com", pathname },
    addEventListener() {},
    setTimeout() {},
  };
  vm.runInNewContext(read("vendedores/js/portal-vendedor.js"), { window, document, history: { replaceState() {} } });
  document.ready();
  await new Promise((resolve) => setImmediate(resolve));
  return window.location;
}

const submit = (element) => element.listeners.submit({ preventDefault() {} });

for (const scenario of [
  { name: "credenciales válidas", profile: { activo: true, rol: "vendedor", vendedor_id: "seller" }, redirect: "./dashboard.html" },
  { name: "credenciales inválidas", credentialsRejected: true, message: /Verificá tus datos/ },
  { name: "usuario autenticado sin perfil", profile: null, message: /todavía no está habilitado/ },
  { name: "perfil de otro rol", profile: { activo: true, rol: "admin", vendedor_id: "seller" }, message: /todavía no está habilitado/ },
]) {
  test(`el login distingue ${scenario.name}`, async () => {
    const elements = new Map([
      ["email", makeElement("email", " VENTAS@example.com ")],
      ["password", makeElement("password", "test-password")],
      ...["portal-status", "portal-login-form", "portal-login-submit"].map((id) => [id, makeElement(id)]),
    ]);
    let session = null;
    const signOutScopes = [];
    const client = {
      auth: {
        onAuthStateChange() {},
        async getSession() { return { data: { session } }; },
        async signInWithPassword({ email }) {
          assert.equal(email, "ventas@example.com");
          if (scenario.credentialsRejected) return { error: new Error("Invalid credentials") };
          session = { user: { id: "auth-seller" } };
          return { error: null };
        },
        async signOut({ scope }) { signOutScopes.push(scope); },
      },
      from(table) {
        assert.equal(table, "perfiles");
        return {
          select() { return this; },
          eq(column, value) { assert.equal(column, "user_id"); assert.equal(value, "auth-seller"); return this; },
          async maybeSingle() { return { data: scenario.profile, error: null }; },
        };
      },
    };
    const location = await loadPortal({ page: "login", client, elements });
    await submit(elements.get("portal-login-form"));
    assert.equal(location.href, scenario.redirect ?? "");
    assert.deepEqual(signOutScopes, scenario.message && !scenario.credentialsRejected ? ["local"] : []);
    if (scenario.message) assert.match(elements.get("portal-status").textContent, scenario.message);
    assert.equal(elements.get("portal-login-submit").disabled, false);
  });
}

test("la solicitud de recuperación solo usa Auth y vuelve al perfil del mismo sitio", async () => {
  const elements = new Map(["recovery_email", "portal-recovery-form", "portal-recovery-submit", "portal-status"]
    .map((id) => [id, makeElement(id)]));
  elements.get("recovery_email").value = "vendor@example.com";
  const calls = [];
  const client = { auth: {
    onAuthStateChange() {},
    async resetPasswordForEmail(email, { redirectTo }) {
      calls.push({ email, redirectTo });
      return { error: null };
    },
  } };
  await loadPortal({ page: "recovery", client, elements, pathname: "/vendedores/recuperar.html" });
  await submit(elements.get("portal-recovery-form"));
  assert.deepEqual(calls, [{ email: "vendor@example.com", redirectTo: "https://example.com/vendedores/perfil.html?recovery=1" }]);
  assert.match(elements.get("portal-status").textContent, /Si el email está registrado/);
});

async function runPasswordChange({ search, authEvent, currentPassword, verifyError = null, updateError = null, editProfile = false }) {
  const ids = [
    "portal-logout-button", "portal-logout-link", "portal-profile-status", "portal-password-status",
    "profile_codigo_vendedor", "profile_nombre", "profile_login_email", "profile_email", "profile_telefono",
    "profile_alias_cbu", "portal-update-profile-form", "portal-update-profile-submit", "portal-change-password-form",
    "portal-change-password-submit", "current_password_group", "current_password", "new_password", "confirm_password",
    "portal-profile-copy",
  ];
  const elements = new Map(ids.map((id) => [id, makeElement(id)]));
  elements.get("current_password").value = currentPassword;
  elements.get("new_password").value = "ReplacementPass123!";
  elements.get("confirm_password").value = "ReplacementPass123!";
  let updateAttributes;
  let hiddenAtUpdate;
  const authCalls = [];
  const profileCalls = [];
  let signOutCalls = 0;
  const session = { user: { id: "auth-user", email: "rona@example.com" } };
  const profile = { user_id: session.user.id, nombre: "Rolando", rol: "vendedor", activo: true, vendedor_id: "seller-id" };
  const seller = { id: "seller-id", codigo_vendedor: "RONA596", email: "contact@example.com", telefono: "", alias_cbu: "" };
  let authStateListener;
  const client = {
    auth: {
      onAuthStateChange(listener) { authStateListener = listener; if (authEvent) listener(authEvent, session); return { data: { subscription: { unsubscribe() {} } } }; },
      async getSession() { return { data: { session } }; },
      async signOut() { signOutCalls += 1; return { error: null }; },
      async signInWithPassword(credentials) {
        authCalls.push({ method: "signInWithPassword", attributes: credentials });
        if (!verifyError) authStateListener("SIGNED_IN", session);
        return { error: verifyError };
      },
      async updateUser(attributes) {
        authCalls.push({ method: "updateUser", attributes });
        updateAttributes = attributes;
        hiddenAtUpdate = elements.get("current_password_group").hidden;
        return { error: updateError };
      },
    },
    from(table) {
      const call = { table };
      profileCalls.push(call);
      const query = {
        select() { return query; },
        eq(column, value) { call.filter = [column, value]; return query; },
        update({ email, telefono, alias_cbu }) { call.update = { email, telefono, alias_cbu }; return query; },
        maybeSingle() { return Promise.resolve({ data: table === "perfiles" ? profile : seller, error: null }); },
      };
      return query;
    },
  };
  await loadPortal({ page: "profile", client, elements, search, pathname: "/vendedores/perfil.html" });
  assert.equal(typeof authStateListener, "function");
  if (editProfile) {
    elements.get("profile_email").value = " NEW@example.com ";
    elements.get("profile_telefono").value = " 2641234567 ";
    elements.get("profile_alias_cbu").value = " alias.prueba ";
    await submit(elements.get("portal-update-profile-form"));
    return { elements, profileCalls };
  }
  await elements.get("portal-change-password-form").listeners.submit({ preventDefault() {} });
  return { updateAttributes, hiddenAtUpdate, authCalls, signOutCalls, session, elements };
}

test("el perfil lee y actualiza solo el vendedor vinculado a la sesión", async () => {
  const { elements, profileCalls } = await runPasswordChange({ editProfile: true });
  assert.deepEqual(profileCalls, [
    { table: "perfiles", filter: ["user_id", "auth-user"] },
    { table: "vendedores", filter: ["id", "seller-id"] },
    { table: "vendedores", filter: ["id", "seller-id"], update: {
      email: "new@example.com", telefono: "2641234567", alias_cbu: "alias.prueba",
    } },
  ]);
  assert.match(elements.get("portal-profile-status").textContent, /Datos actualizados/);
});

test("?recovery=1 por sí solo no permite omitir la contraseña actual", async () => {
  const result = await runPasswordChange({
    search: "?recovery=1",
    currentPassword: "CurrentPass123!",
    verifyError: new Error("Invalid login credentials"),
  });
  assert.deepEqual(result.authCalls.map(({ method }) => method), ["signInWithPassword"]);
  assert.equal(result.elements.get("current_password_group").hidden, false);
});

test("la pantalla normal sin contraseña actual no inicia un cambio", async () => {
  const result = await runPasswordChange({ search: "", currentPassword: "" });
  assert.deepEqual(result.authCalls, []);
  assert.equal(result.elements.get("current_password_group").hidden, false);
});

test("el cambio normal reautentica primero con el email de la sesión y luego cambia la contraseña", async () => {
  const result = await runPasswordChange({ search: "", currentPassword: "CurrentPass123!" });
  assert.deepEqual(JSON.parse(JSON.stringify(result.authCalls)), [
    { method: "signInWithPassword", attributes: { email: "rona@example.com", password: "CurrentPass123!" } },
    { method: "updateUser", attributes: { password: "ReplacementPass123!" } },
  ]);
  assert.equal(result.session.user.id, "auth-user");
});

test("si signInWithPassword rechaza la contraseña actual, no se llama a updateUser", async () => {
  const result = await runPasswordChange({
    search: "",
    currentPassword: "IncorrectPass123!",
    verifyError: new Error("Invalid login credentials"),
  });
  assert.deepEqual(JSON.parse(JSON.stringify(result.authCalls)), [
    { method: "signInWithPassword", attributes: { email: "rona@example.com", password: "IncorrectPass123!" } },
  ]);
  assert.match(result.elements.get("portal-password-status").textContent, /contraseña actual es incorrecta/);
  assert.match(result.elements.get("portal-password-status").className, /is-error/);
  assert.doesNotMatch(result.elements.get("portal-password-status").className, /is-success/);
  assert.equal(result.elements.get("portal-change-password-submit").disabled, false);
  assert.equal(result.session.user.id, "auth-user");
  assert.equal(result.signOutCalls, 0);
});

test("un error devuelto por updateUser se presenta como error", async () => {
  const result = await runPasswordChange({
    search: "",
    currentPassword: "CurrentPass123!",
    updateError: new Error("Password update failed"),
  });
  assert.deepEqual(result.authCalls.map(({ method }) => method), ["signInWithPassword", "updateUser"]);
  assert.match(result.elements.get("portal-password-status").className, /is-error/);
  assert.doesNotMatch(result.elements.get("portal-password-status").className, /is-success/);
});

test("el evento PASSWORD_RECOVERY de Auth permite el cambio sin contraseña anterior", async () => {
  const result = await runPasswordChange({ search: "", authEvent: "PASSWORD_RECOVERY", currentPassword: "" });
  assert.deepEqual(JSON.parse(JSON.stringify(result.updateAttributes)), { password: "ReplacementPass123!" });
  assert.deepEqual(JSON.parse(JSON.stringify(result.authCalls)), [
    { method: "updateUser", attributes: { password: "ReplacementPass123!" } },
  ]);
  assert.equal(result.hiddenAtUpdate, true);
});

test("las páginas Auth cargan una versión fija de supabase-js y no piden código vendedor", () => {
  for (const page of ["vendedores/login.html", "vendedores/recuperar.html", "vendedores/dashboard.html", "vendedores/perfil.html"]) {
    assert.match(read(page), /@supabase\/supabase-js@2\.116\.0/);
  }
  assert.doesNotMatch(read("vendedores/login.html"), /codigo_vendedor/);
  assert.doesNotMatch(read("vendedores/recuperar.html"), /codigo_vendedor/);
  assert.doesNotMatch(read("vendedores/perfil.html"), /profile_dni|profile_apellido/);
});
