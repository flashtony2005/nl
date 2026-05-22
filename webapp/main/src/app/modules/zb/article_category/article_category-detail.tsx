import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions, InputNumber, Typography } from 'antd';
import {
  DetailDialog,
  DetailField,
  DateFormat,
  NumberFormat,
  StateText,
  Upload,
  DictionaryText,
  UploadFieldImage,
  ListInputText,
} from 'react-infosys';
import useArticleCategory from './article_category-hooks';
const { Paragraph } = Typography;

export const ArticleCategoryDetail = (props: { data: any }) => {
  const { data = {} } = props;

  const columns = [
    {
      title: '名称',
      dataIndex: 'name',
    },
    {
      title: '英文名称',
      dataIndex: 'name_en',
    },
    {
      title: '注解',
      dataIndex: 'desc',
      input(text) {
        return <Paragraph ellipsis={{ rows: 3, expandable: false }}>{text}</Paragraph>;
      },
    },
    {
      title: '排序',
      dataIndex: 'px',
    },
  ];

  const columnsArticle = [
    {
      title: '标题',
      dataIndex: 'title',
    },
    {
      title: '摘要',
      dataIndex: 'summary',
    },
    {
      title: '排序',
      dataIndex: 'px',
    },
  ];

  return (
    <div>
      <Descriptions>
        <Descriptions.Item label="父级分类">{data.fjfl}</Descriptions.Item>
        <Descriptions.Item label="标题">{data.title}</Descriptions.Item>
        <Descriptions.Item label="内容描述" span={3}>
          {data.content}
        </Descriptions.Item>
        <Descriptions.Item label="摘要" span={3}>
          {data.summary}
        </Descriptions.Item>
        <Descriptions.Item label="类型">
          <DictionaryText value={data.type} dictionary="lx" />
        </Descriptions.Item>
        <Descriptions.Item label="图标">
          <UploadFieldImage value={data.icon} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="排序编码">{data.orderNumber}</Descriptions.Item>
        <Descriptions.Item label="创建日期">
          <DateFormat value={data.created} />
        </Descriptions.Item>
        <Descriptions.Item label="修改日期">
          <DateFormat value={data.modified} />
        </Descriptions.Item>
      </Descriptions>
      <div>
        <h5>
          <DictionaryText value={data.type} dictionary="lx" />
          明细
        </h5>
        <ListInputText
          columns={data.type === '1' ? columns : columnsArticle}
          value={data.type === '1' ? data.markerList : data.articleList}
          rowKey="id"
          scroll={{ y: 500 }}
        />
      </div>
    </div>
  );
};

export const ArticleCategoryDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useArticleCategory();

  useEffect(() => {
    get().then(res => setData(res.data));
  }, [get]);

  return (
    <DetailDialog title="栏目分类表" onClose={onDialogClose}>
      <div>
        <ArticleCategoryDetail data={data} />
      </div>
    </DetailDialog>
  );
};

export default ArticleCategoryDetailDialog;
