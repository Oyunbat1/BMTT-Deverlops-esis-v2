import { type Api, HUB_BASE_URL, exampleBody, examplePath } from "./catalog";

export type Lang = "curl" | "js" | "python";

export const LANGS: { key: Lang; label: string }[] = [
  { key: "curl", label: "cURL" },
  { key: "js", label: "Node.js" },
  { key: "python", label: "Python" },
];

export function snippet(api: Api, lang: Lang): string {
  const url = `${HUB_BASE_URL}${examplePath(api)}`;
  const body = exampleBody(api);
  const json = body ? JSON.stringify(body, null, 2) : undefined;

  if (lang === "curl") {
    return [
      `curl -X ${api.method} "${url}" \\`,
      `  -H "Authorization: Bearer $ESIS_TOKEN"${json ? " \\" : ""}`,
      ...(json ? [`  -H "Content-Type: application/json" \\`, `  -d '${JSON.stringify(body)}'`] : []),
    ].join("\n");
  }

  if (lang === "js") {
    return [
      `const res = await fetch("${url}", {`,
      `  method: "${api.method}",`,
      `  headers: {`,
      `    Authorization: \`Bearer \${process.env.ESIS_TOKEN}\`,`,
      ...(json ? [`    "Content-Type": "application/json",`] : []),
      `  },`,
      ...(json ? [`  body: JSON.stringify(${json.replace(/\n/g, "\n  ")}),`] : []),
      `});`,
      ``,
      `const { SUCCESS_CODE, RESPONSE_MESSAGE, RESULT } = await res.json();`,
    ].join("\n");
  }

  return [
    `import os, requests`,
    ``,
    `res = requests.${api.method.toLowerCase()}(`,
    `    "${url}",`,
    `    headers={"Authorization": f"Bearer {os.environ['ESIS_TOKEN']}"},`,
    ...(json ? [`    json=${json.replace(/\n/g, "\n    ").replace(/null/g, "None").replace(/true/g, "True").replace(/false/g, "False")},`] : []),
    `    timeout=15,`,
    `)`,
    `data = res.json()  # {SUCCESS_CODE, RESPONSE_MESSAGE, RESULT}`,
  ].join("\n");
}
