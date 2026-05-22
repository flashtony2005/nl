import React, { useEffect } from 'react';
import MarkdownIt from 'markdown-it';
import MdEditorLite from 'react-markdown-editor-lite';
import 'react-markdown-editor-lite/lib/index.css';
import PictureSelectPlugin from './plugin/markdown-picture-select-plugin';

const mdParser = new MarkdownIt(/* Markdown-it options */);

interface EditorProps {
  value?: string;
  onChange?: (e) => void;
  [propName: string]: any;
}

export const MdEditor = ({ value, onChange, ...rest }: EditorProps) => {
  useEffect(() => {
    MdEditorLite.unuse(PictureSelectPlugin);
    MdEditorLite.use(PictureSelectPlugin, { id: rest.id, type: 2, tableName: rest.tableName });
  }, []);

  const handleEditorChange = ({ html, text }) => {
    onChange && onChange(text);
  };

  return <MdEditorLite value={value} renderHTML={t => mdParser.render(t)} onChange={handleEditorChange} {...rest} />;
};

export default MdEditor;
