import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions } from 'antd';
import { DetailDialog, DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText, UploadFieldImage } from 'react-infosys';
import useArticle from './article-hooks';

export const ArticleDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <Descriptions>
      <Descriptions.Item label="标题" span={3}>
        {data.title}
      </Descriptions.Item>
      {/*<Descriptions.Item label="栏目">
        <DictionaryText mode="multiple" value={data.articleCategorys} url="zb/api/article_category/dictionary" />
      </Descriptions.Item>*/}
      {/*<Descriptions.Item label="编辑模式" span={2}>
        <DictionaryText
          value={data.editMode}
          dictionary={[
            { id: 'markdown', text: 'markdown' },
            { id: 'html', text: 'html' },
          ]}
        />
      </Descriptions.Item>*/}
      <Descriptions.Item label="摘要" span={3}>
        {data.summary}
      </Descriptions.Item>
      <Descriptions.Item label="内容" span={3}>
        {data.content}
      </Descriptions.Item>
      <Descriptions.Item label="连接到">{data.linkTo}</Descriptions.Item>
      <Descriptions.Item label="缩略图">
        <UploadFieldImage value={data.thumbnail} height={50} />
      </Descriptions.Item>
      <Descriptions.Item label="排序编号">{data.orderNumber}</Descriptions.Item>
      <Descriptions.Item label="状态">
        <StateText value={data.status === '1' ? true : false} />
      </Descriptions.Item>
      <Descriptions.Item label="创建日期">
        <DateFormat value={data.created} />
      </Descriptions.Item>
      <Descriptions.Item label="最后更新日期">
        <DateFormat value={data.modified} />
      </Descriptions.Item>
      <Descriptions.Item label="备注信息" span={3}>
        {data.remarks}
      </Descriptions.Item>
    </Descriptions>
  );
};

export const ArticleDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useArticle();

  useEffect(() => {
    get().then(res =>
      setData({
        ...res.data,
        //   articleCategorys: res.data.articleCategorys.map(articleCategory => articleCategory.id.toString()),
      })
    );
  }, [get]);

  return (
    <DetailDialog title="文章表" onClose={onDialogClose}>
      <div>
        <ArticleDetail data={data} />
      </div>
    </DetailDialog>
  );
};

export default ArticleDetailDialog;
