import React, { useEffect, useState } from 'react';
import { EditorState, ContentState, convertToRaw } from 'draft-js';
import draftToHtml from 'draftjs-to-html';
import htmlToDraft from 'html-to-draftjs';
import { Editor } from 'react-draft-wysiwyg';
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';
import PictureSelectPlugin from './plugin/html-picture-select-plugin';
import { myBlockRenderer } from './customBlockRenderFunc.tsx';

interface EditorProps {
  value?: string;
  onChange?: (e) => void;
  [propName: string]: any;
}

const HtmlEditor = ({ value, onChange, ...rest }: EditorProps) => {
  const [editorState, setEditorState] = useState(EditorState.createEmpty());
  const [html, setHtml] = useState('');

  useEffect(() => {
    if (value) {
      if (html !== value) {
        const contentBlock = htmlToDraft(value);
        if (contentBlock) {
          const contentState = ContentState.createFromBlockArray(contentBlock.contentBlocks);
          const es = EditorState.createWithContent(contentState);
          setEditorState(es);
        }
      }
    }
  }, [value]);

  const onEditorStateChange = es => {
    setEditorState(es);
    const data = draftToHtml(convertToRaw(es.getCurrentContent()));
    setHtml(data);
    onChange && onChange(data);
  };

  return (
    <Editor
      wrapperClassName="draft-wysiwyg-wrapper"
      editorClassName="draft-wysiwyg-editor"
      toolbarClassName="draft-wysiwyg-toolbar"
      editorState={editorState}
      onEditorStateChange={onEditorStateChange}
      localization={{ locale: 'zh' }}
      toolbarCustomButtons={[
        <PictureSelectPlugin key="PictureSelectPlugin" config={{ id: rest.id, type: 2, tableName: rest.tableName }} />,
      ]}
      customBlockRenderFunc={myBlockRenderer}
    />
  );
};

export default HtmlEditor;
