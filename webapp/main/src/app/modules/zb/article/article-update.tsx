import React, { useState, useEffect, useRef, useMemo } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Button } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, useAuth, UploadField } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './article';
import useArticle from './article-hooks';
import MdEditor from 'app/component/markdown-editor';
import HtmlEditor from 'app/component/html-editor';
import './article-update.scss';
import { toast } from 'react-toastify';
import Material from 'app/component/material';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const editors = {
  md: 'markdown',
  html: 'html',
};

export const ArticleUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew, getOrderNumber } = useArticle();
  const [editor, setEditor] = useState(editors.md);
  const { account } = useAuth();
  const material = useRef<any>();

  useEffect(() => {
    if (isNew()) {
      getOrderNumber().then(res => {
        setData({
          editMode: editors.md,
          userId: account.id,
          orderNumber: res.data,
          status: true,
        });
        form.resetFields();
      });
    } else {
      get().then(res => {
        if (res.data.commentTime) res.data.commentTime = moment(res.data.commentTime);
        if (res.data.created) res.data.created = moment(res.data.created);
        if (res.data.modified) res.data.modified = moment(res.data.modified);
        setData({
          ...res.data,
          status: res.data.status === '1' ? true : false,
          //   articleCategorys: res.data.articleCategorys.map(articleCategory => articleCategory.id.toString()),
        });
        if (res.data.editMode) {
          setEditor(res.data.editMode);
        }
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      const values = await form.validateFields();
      if (values.status != null) {
        values.status = values.status === true ? '1' : '0';
      } else {
        values.status = data.status === true ? '1' : '0';
      }
      await update({
        ...data,
        ...values,
        //  articleCategorys: values.articleCategorys.map(articleCategoryId => ({ id: articleCategoryId })),
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  const onValuesChange = (changedValues, allValues) => {
    if (changedValues.editMode) {
      setEditor(changedValues.editMode);
    }
  };

  const EditorComponet = useMemo(() => {
    if (editor === editors.md) {
      return <MdEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="article" />;
    } else {
      return <HtmlEditor id={props.match.params.id} />;
    }
  }, [editor, props.match.params]);

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  return (
    <>
      <UpdateDialog title="文章表" onClose={onDialogClose} saveMethod={saveMethod}>
        <div>
          <Form form={form} {...layout} initialValues={data} onValuesChange={onValuesChange}>
            <Row xs={2}>
              <Col>
                <Form.Item
                  label="标题"
                  name="title"
                  rules={[
                    { max: 256, message: '超出标题的字数:256!' },
                    { required: true, message: '请输入标题!' },
                  ]}
                >
                  <Input />
                </Form.Item>
              </Col>
              {/*<Col>
                <Form.Item label="栏目" name="articleCategorys" rules={[{ required: true, message: '请输入栏目!' }]}>
                  <DictionarySelecter mode="multiple" url="zb/api/article_category/dictionary" cache={false} />
                </Form.Item>
              </Col>*/}
              {/*<Col>
                <Form.Item label="编辑模式" name="editMode" rules={[{ max: 32, message: '超出编辑模式的字数:32!' }]}>
                  <DictionarySelecter
                    dictionary={[
                      { id: editors.md, text: editors.md },
                      { id: editors.html, text: editors.html },
                    ]}
                  />
                </Form.Item>
              </Col>*/}
              <Col xs={12}>
                <Form.Item
                  labelCol={{ span: 3 }}
                  wrapperCol={{ span: 21 }}
                  label="摘要"
                  name="summary"
                  rules={[]}
                  extra={
                    <Button type="primary" onClick={onMaterial} className="mt-2 mr-2">
                      素材
                    </Button>
                  }
                >
                  <Input.TextArea rows={5} />
                </Form.Item>
              </Col>
              <Col xs={12}>
                <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="内容" name="content" rules={[]}>
                  {EditorComponet}
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="连接到" name="linkTo" rules={[{ max: 512, message: '超出连接到的字数:512!' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="缩略图" name="thumbnail" rules={[]}>
                  <UploadField subPath="Upload/Picture/article" listType="picture" />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="视频" name="videoUrl" rules={[]}>
                  <UploadField subPath="Upload/Video/article" listType="picture" />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="小程序打开类型" name="miniOpenType" rules={[]}>
                  <DictionarySelecter
                    selectMinNum={0}
                    emptyOption
                    dictionary={[
                      { id: 'image', text: '图片' },
                      { id: 'video', text: '视频' },
                      { id: 'page', text: '普通页面' },
                      { id: 'tabPage', text: '导航栏页面' },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="小程序页面" name="miniPath" rules={[]}>
                  <Input style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="排序编号" name="orderNumber" rules={[]}>
                  <InputNumber style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col>
                <Form.Item label="状态" name="status" rules={[]}>
                  <StateInput />
                </Form.Item>
              </Col>
              <Col xs={12}>
                <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="备注信息" name="remarks" rules={[]}>
                  <Input.TextArea rows={5} />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>
      </UpdateDialog>
      <Material ref={material} id={props.match.params.id} type="2" tableName="article" />
    </>
  );
};

export default ArticleUpdateDialog;
