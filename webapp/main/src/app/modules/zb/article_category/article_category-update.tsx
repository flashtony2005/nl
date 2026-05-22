import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RouteComponentProps, useParams } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Typography, message } from 'antd';
import { Row, Col } from 'reactstrap';
import {
  UpdateDialog,
  useTable,
  StateInput,
  Upload,
  DictionarySelecter,
  UploadField,
  useAuth,
  PopupSelecter,
  ListInput,
  ListInputText,
  DictionaryText,
} from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './article_category';
import useArticleCategory from './article_category-hooks';
import MarkerSelector from 'app/component/popup/marker-selector';
import ArticleCategorySelector, { ArticleCategorySelectorText } from 'app/component/popup/article-category-selector';
import ArticleSelector from 'app/component/popup/article-selector';
const { Paragraph, Text } = Typography;
import { includes, isEmpty } from 'lodash';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
export const ArticleCategoryUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew, getOrderNumber } = useArticleCategory();
  const { account } = useAuth();
  const listInput = useRef<any>();
  const [listValue, setListValue] = useState<any[]>([]);
  const [marker, setMarker] = useState<any>();
  const listInputArticle = useRef<any>();
  const [listValueArticle, setListValueArticle] = useState<any[]>([]);
  const [article, setArticle] = useState<any>();
  const params = useParams<any>();

  useEffect(() => {
    if (isNew()) {
      getOrderNumber().then(res => {
        setData({
          userId: account.id,
          orderNumber: res.data,
        });
        form.resetFields();
      });
    } else {
      get().then(res => {
        if (res.data.created) res.data.created = moment(res.data.created);
        if (res.data.modified) res.data.modified = moment(res.data.modified);
        setData(res.data);
        setListValue(res.data.markerList);
        setListValueArticle(res.data.articleList);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      const values = await form.validateFields();
      let saveData = null;
      if (data.type === '1') {
        if (isEmpty(marker.data)) {
          message.error('请添加至少一项景点');
          return;
        }
        if (!listInput.current.validate()) {
          return;
        }
        const markerData = marker.data.map(d => {
          d.markerId = d.id;
          d.categoryId = params.id;
          d.orderNum = d.px;
          return d;
        });
        saveData = { articleCategory: { ...data, ...values }, data: markerData };
      } else {
        if (isEmpty(article.data)) {
          message.error('请添加至少一项文章');
          return;
        }
        if (!listInputArticle.current.validate()) {
          return;
        }
        const articleData = article.data.map(d => {
          d.articleId = d.id;
          d.orderNum = d.px;
          return d;
        });
        saveData = { articleCategory: { ...data, ...values }, dataArticle: articleData };
      }
      await update(saveData).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleFieldsChange = changedFields => {
    if (changedFields.some(f => includes(f.name, 'type'))) {
      setData({ ...data, type: form.getFieldValue('type') });
    }
  };

  const columns = [
    {
      title: '名称',
      dataIndex: 'name',
      input(text) {
        return <span>{text}</span>;
      },
    },
    {
      title: '英文名称',
      dataIndex: 'name_en',
      input(text) {
        return <span>{text}</span>;
      },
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
      required: true,
      input: () => <InputNumber />,
    },
  ];

  const handelListChange = useCallback(e => {
    setMarker(e);
  }, []);

  const columnsArticle = [
    {
      title: '标题',
      dataIndex: 'title',
      input(text, record) {
        return <span>{text}</span>;
      },
    },
    {
      title: '摘要',
      dataIndex: 'summary',
      input(text, record) {
        return <span>{text}</span>;
      },
    },
    {
      title: '排序',
      dataIndex: 'px',
      required: true,
      input: () => <InputNumber />,
    },
  ];

  const handelListChangeArticle = useCallback(e => {
    setArticle(e);
  }, []);

  return (
    <UpdateDialog title="栏目分类表" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data} onFieldsChange={handleFieldsChange}>
          <Row xs={2}>
            <Col>
              <Form.Item label="父级分类" name="pid" rules={[]}>
                <PopupSelecter text={<ArticleCategorySelectorText />}>
                  <ArticleCategorySelector />
                </PopupSelecter>
              </Form.Item>
            </Col>
            <Col>
              <Form.Item
                label="标题"
                name="title"
                rules={[
                  { max: 512, message: '超出标题的字数:512!' },
                  { required: true, message: '请输入标题!' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="内容描述" name="content" rules={[]}>
                <Input.TextArea rows={5} />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="摘要" name="summary" rules={[]}>
                <Input.TextArea rows={5} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="类型" name="type" rules={[{ required: true, message: '请输入类型!' }]}>
                <DictionarySelecter dictionary="lx" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="图标" name="icon" rules={[{ max: 128, message: '超出图标的字数:128!' }]}>
                <UploadField subPath="Upload/Picture/article_category" listType="picture" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="排序编码" name="orderNumber" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          {data.type === '1' && (
            <div>
              <PopupSelecter
                value={JSON.stringify(listValue)}
                onChange={d =>
                  setListValue(
                    d
                      ? JSON.parse(d).map((e, index) => {
                          e.px = index + 1;
                          return e;
                        })
                      : []
                  )
                }
              >
                <MarkerSelector returnRecord={true} />
              </PopupSelecter>
              <h5 style={{ marginTop: '10px' }}>
                <DictionaryText value={data.type} dictionary="lx" />
                明细
              </h5>
              <ListInput
                columns={columns}
                value={listValue}
                rowKey="id"
                ref={listInput}
                onChange={handelListChange}
                canAdd={false}
                canDelete={false}
                style={{ marginTop: '10px' }}
                type={listValue.length === 0 ? 'text' : 'input'}
              />
            </div>
          )}
          {data.type === '2' && (
            <div>
              <PopupSelecter
                value={JSON.stringify(listValueArticle)}
                onChange={d =>
                  setListValueArticle(
                    d
                      ? JSON.parse(d).map((e, index) => {
                          e.px = index + 1;
                          return e;
                        })
                      : []
                  )
                }
              >
                <ArticleSelector returnRecord={true} />
              </PopupSelecter>
              <h5 style={{ marginTop: '10px' }}>
                <DictionaryText value={data.type} dictionary="lx" />
                明细
              </h5>
              <ListInput
                columns={columnsArticle}
                value={listValueArticle}
                rowKey="id"
                ref={listInputArticle}
                onChange={handelListChangeArticle}
                canAdd={false}
                canDelete={false}
                style={{ marginTop: '10px' }}
                type={listValueArticle.length === 0 ? 'text' : 'input'}
              />
            </div>
          )}
        </Form>
      </div>
    </UpdateDialog>
  );
};

export default ArticleCategoryUpdateDialog;
