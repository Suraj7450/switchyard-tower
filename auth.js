function base64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

connect.addEventListener("click", async () => {
  if (apiKey) {
    apiKey = null;
    sessionStorage.removeItem(storageKey);
    activeJob?.abort();
    update("Disconnected from Pollinations.");
    return;
  }
  connect.disabled = true;
  try {
    const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
    const state = base64Url(crypto.getRandomValues(new Uint8Array(24)));
    const challenge = base64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
    sessionStorage.setItem(pendingKey, JSON.stringify({ state, verifier }));
    const url = new URL("https://enter.pollinations.ai/authorize");
    url.search = new URLSearchParams({
      response_type: "code",
      redirect_uri: callback,
      state,
      code_challenge: challenge,
      code_challenge_method: "S256",
      budget: "1",
      expiry: "1",
      models: "community/pollinations-ai/floret,community/pollinations-ai/polli,z-ai/glm-5.3-flash,openai/gpt-6.2-sol",
    });
    location.assign(url);
  } catch {
    connect.disabled = false;
    update("Couldn’t start Pollinations sign-in. Try again.");
  }
});

async function finishConnection() {
  const params = new URLSearchParams(location.search);
  if (!params.has("code") && !params.has("error")) return;
  history.replaceState(null, "", callback);
  connect.disabled = true;
  try {
    const pending = JSON.parse(sessionStorage.getItem(pendingKey));
    sessionStorage.removeItem(pendingKey);
    if (!pending || pending.state !== params.get("state") || !params.get("code")) {
      throw new Error("Sign-in was canceled or expired. Connect again.");
    }
    const response = await fetch("https://enter.pollinations.ai/api/oauth/token", {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: params.get("code"),
        redirect_uri: callback,
        code_verifier: pending.verifier,
      }),
    });
    if (!response.ok) throw new Error("Pollinations couldn’t complete sign-in. Try again.");
    const { access_token: token } = await response.json();
    if (typeof token !== "string" || !token) throw new Error("Pollinations didn’t return a session.");
    apiKey = token;
    sessionStorage.setItem(storageKey, token);
    update("Connected. Choose a floor and run a job.");
  } catch (error) {
    update(error.message);
  } finally {
    connect.disabled = false;
  }
}

update();
finishConnection();


