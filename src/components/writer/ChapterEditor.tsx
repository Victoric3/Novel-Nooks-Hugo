"use client";

import React from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

interface ChapterEditorProps {
  index: number;
  title: string;
  content: string;
  onTitleChange: (index: number, title: string) => void;
  onContentChange: (index: number, content: string) => void;
  onRemove: (index: number) => void;
}

const ChapterEditor: React.FC<ChapterEditorProps> = ({
  index,
  title,
  content,
  onTitleChange,
  onContentChange,
  onRemove,
}) => {
  const characterCount = content.length;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Chapter {index + 1}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRemove(index)}
        >
          Remove
        </Button>
      </div>

      <div className="space-y-4">
        <Input
          label="Chapter Title"
          value={title}
          onChange={(e) => onTitleChange(index, e.target.value)}
        />

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Content
          </label>
          <textarea
            className="w-full rounded-md border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            rows={12}
            value={content}
            onChange={(e) => onContentChange(index, e.target.value)}
            placeholder="Write your chapter content here..."
          />
          <div className="mt-1 flex justify-end">
            <span className="text-xs text-gray-400">
              {characterCount.toLocaleString()} characters
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChapterEditor;
