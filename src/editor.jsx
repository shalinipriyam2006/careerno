import React from "react";
import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/esm/vs/editor/editor.api.js";
import "monaco-editor/esm/vs/basic-languages/java/java.contribution.js";
import "monaco-editor/esm/vs/basic-languages/python/python.contribution.js";
import "monaco-editor/esm/vs/basic-languages/cpp/cpp.contribution.js";
import "monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution.js";
import Worker from "monaco-editor/esm/vs/editor/editor.worker.js?worker";
self.MonacoEnvironment = { getWorker: () => new Worker() };
loader.config({ monaco });
export default function Code({ lang, value, set }) {
  return (
    <Editor
      height="370px"
      theme="vs-dark"
      language={lang}
      value={value}
      onChange={set}
      options={{ minimap: { enabled: false }, automaticLayout: true }}
    />
  );
}
