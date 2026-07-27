import React, { Component } from 'react';

export const myBlockRenderer = (contentBlock: any): any => {
  const type = contentBlock.getType();

  // 图片类型转换为mediaComponent
  if (type === 'atomic') {
    return {
      component: Media,
      editable: false,
      props: {
        foo: 'bar',
      },
    };
  }
};

class Media extends Component {
  render() {
    const { block, contentState } = this.props as any;
    const entityKey = block.getEntityAt(0);
    if (!entityKey) return null;
    const data = contentState.getEntity(entityKey).getData();
    const emptyHtml = ' ';
    return (
      <div>
        {emptyHtml}
        <img src={data.src} alt={data.alt || ''} style={{ height: data.height || 'auto', width: data.width || 'auto' }} />
      </div>
    );
  }
}
