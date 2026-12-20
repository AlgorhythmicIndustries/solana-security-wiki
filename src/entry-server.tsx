import { ExportTools } from "./components/ExportTools";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";

export function render(path: string) {
  return renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  );
}

export function renderTools(path: string) {
  return renderToString(<ExportTools path={path} />);
}
