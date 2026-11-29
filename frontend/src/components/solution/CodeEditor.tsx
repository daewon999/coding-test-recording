import 'monaco-editor/features/register.all.js';
import Editor, { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor/editor';
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import 'monaco-editor/languages/definitions/python/register.js';
import 'monaco-editor/languages/definitions/java/register.js';
import 'monaco-editor/languages/definitions/cpp/register.js';
import 'monaco-editor/languages/definitions/javascript/register.js';
import 'monaco-editor/languages/definitions/typescript/register.js';
import 'monaco-editor/languages/definitions/csharp/register.js';
import 'monaco-editor/languages/definitions/go/register.js';
import 'monaco-editor/languages/definitions/kotlin/register.js';
import 'monaco-editor/languages/definitions/rust/register.js';
import 'monaco-editor/languages/definitions/swift/register.js';

// Bundle the editor and its worker locally so editing does not require a CDN.
self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });

const languages: Record<string, [string, string]> = {
  python: ['python', 'py'], python3: ['python', 'py'], py: ['python', 'py'],
  pypy: ['python', 'py'], pypy3: ['python', 'py'],
  java: ['java', 'java'], c: ['c', 'c'], cpp: ['cpp', 'cpp'],
  'c++': ['cpp', 'cpp'], javascript: ['javascript', 'js'], js: ['javascript', 'js'],
  nodejs: ['javascript', 'js'], 'node.js': ['javascript', 'js'],
  typescript: ['typescript', 'ts'], ts: ['typescript', 'ts'],
  'c#': ['csharp', 'cs'], csharp: ['csharp', 'cs'],
  go: ['go', 'go'], kotlin: ['kotlin', 'kt'], rust: ['rust', 'rs'], swift: ['swift', 'swift'],
};

type Props = {
  value: string;
  language: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

export default function CodeEditor({ value, language, disabled = false, onChange }: Props) {
  const normalized = language.toLowerCase().replace(/\s+/g, '');
  const [editorLanguage, extension] = languages[normalized]
    ?? languages[normalized.replace(/\d+(?:\.\d+)*$/, '')]
    ?? ['plaintext', 'txt'];

  return (
    <div className="mt-2 overflow-hidden rounded-lg border border-zinc-700 bg-[#1e1e1e]">
      <div className="flex items-center justify-between border-b border-zinc-700 bg-[#252526] px-4 py-2 text-xs text-zinc-300">
        <span className="font-mono">solution.{extension}</span>
        <span>{language.trim() || 'Plain text'}</span>
      </div>
      <Editor
        height="420px"
        language={editorLanguage}
        value={value}
        theme="vs-dark"
        onChange={(nextValue) => onChange(nextValue ?? '')}
        loading={<p role="status" className="text-sm text-zinc-300">코드 에디터를 불러오는 중입니다...</p>}
        options={{
          ariaLabel: '풀이 코드',
          readOnly: disabled,
          automaticLayout: true,
          fontFamily: 'Consolas, "Courier New", monospace',
          fontSize: 14,
          lineHeight: 23,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          padding: { top: 16, bottom: 16 },
          tabSize: 4,
          insertSpaces: true,
          bracketPairColorization: { enabled: true },
          wordWrap: 'on',
        }}
      />
    </div>
  );
}

