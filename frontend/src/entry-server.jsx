import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { SeoContext } from "./seo/SeoContext.jsx";

export function render(url) {
  const bag = { current: null };
  const html = renderToString(
    <SeoContext.Provider value={bag}>
      <ThemeProvider>
        <AuthProvider>
          <StaticRouter location={url}>
            <App />
          </StaticRouter>
        </AuthProvider>
      </ThemeProvider>
    </SeoContext.Provider>,
  );
  return { html, seo: bag.current };
}
