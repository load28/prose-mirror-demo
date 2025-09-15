"use client";

import { useState } from "react";
import ProseMirrorEditor from "../components/Editor/ProseMirrorEditor";

export default function Home() {
  const [htmlContent, setHtmlContent] = useState<string>("");

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            ProseMirror Editor Demo
          </h1>
          <p className="text-gray-600">
            왼쪽에서 텍스트를 편집하면 오른쪽에 HTML 결과가 실시간으로 표시됩니다.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Editor Panel */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-blue-600 text-white p-4">
              <h2 className="text-lg font-semibold">에디터</h2>
            </div>
            <div className="p-6">
              <ProseMirrorEditor
                onContentChange={setHtmlContent}
                className="w-full"
              />
            </div>
          </div>

          {/* HTML Preview Panel */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-green-600 text-white p-4">
              <h2 className="text-lg font-semibold">HTML 미리보기</h2>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2">
                  렌더링된 HTML:
                </h3>
                <div
                  className="min-h-[200px] p-4 border border-gray-200 rounded-lg bg-gray-50"
                  dangerouslySetInnerHTML={{ __html: htmlContent }}
                />
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">
                  HTML 소스 코드:
                </h3>
                <pre className="text-xs bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap">
                  {htmlContent || "에디터에서 내용을 입력하면 HTML이 여기에 표시됩니다."}
                </pre>
              </div>
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>
            이 데모는 ProseMirror를 사용하여 구축되었습니다.
            실시간으로 에디터 내용이 HTML로 변환되는 것을 확인할 수 있습니다.
          </p>
        </footer>
      </div>
    </div>
  );
}
