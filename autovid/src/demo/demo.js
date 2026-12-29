// Online demo: the backend is not running, so requests to it are answered here.
// Active only when the site is built with REACT_APP_DEMO=true.
import axios from "axios";

export const isDemo = process.env.REACT_APP_DEMO === "true";
export const DEMO_MESSAGE =
  "The AutoVid APIs are no longer connected, so this online demo can't generate videos. You can run the full project from GitHub.";

export const enterDemo = () => {
  localStorage.setItem("accessToken", "demo");
  localStorage.setItem("user", JSON.stringify({ userId: "demo" }));
};

const reply = (body) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

if (isDemo) {
  const realFetch = window.fetch.bind(window);

  window.fetch = async (url, options) => {
    const address = String(url?.url ?? url);
    if (!address.startsWith("http://localhost:5000")) {
      return realFetch(url, options);
    }
    if (address.endsWith("/auth/login")) {
      return reply({ token: "demo", userId: "demo" });
    }
    if (address.endsWith("/chat/completions")) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return reply(DEMO_MESSAGE);
    }
    return reply({});
  };

  // Video history
  axios.defaults.adapter = async (config) => ({
    data: [],
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  });
}
