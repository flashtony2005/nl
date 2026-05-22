import React, { useRef } from 'react';
import { PictureFilled } from '@ant-design/icons';
import { AtomicBlockUtils } from 'draft-js';
import PicturesWall from './picture-select-dialog';

interface PictureSelectPluginProps {
  onChange?: (e) => void;
  editorState?: any;
  config?: any;
  expanded?: boolean;
}

export const PictureSelectPlugin = (props: PictureSelectPluginProps) => {
  const pictureWall = useRef<{ show: () => void; hide: () => void }>();

  const handleClick = () => pictureWall.current.show();

  const onSelect = item => {
    const { editorState, onChange } = props;
    const entityData = { src: item.url, alt: item.name };
    const entityKey = editorState.getCurrentContent().createEntity('IMAGE', 'MUTABLE', entityData).getLastCreatedEntityKey();
    const newEditorState = AtomicBlockUtils.insertAtomicBlock(editorState, entityKey, ' ');
    onChange(newEditorState);
    pictureWall.current.hide();
  };

  return (
    <div className="rdw-image-wrapper" aria-haspopup="true" aria-expanded={props.expanded} aria-label="picture-select">
      <div className="rdw-option-wrapper" title="插入素材" onClick={handleClick}>
        <PictureFilled />
      </div>
      <PicturesWall ref={pictureWall} onSelect={onSelect} config={props.config} />
    </div>
  );
};

export default PictureSelectPlugin;
