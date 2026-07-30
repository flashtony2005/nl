import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, Button, Modal, message, Divider } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, PopupSelecter, ListInput, UploadField } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzad';
import useZzad from './zzad-hooks';
import { isEmpty } from 'lodash';
import ZzahSelector from 'app/component/popup/zzah-selector';
import MdEditor from 'app/component/markdown-editor';
import { toast } from 'react-toastify';
import Material from 'app/component/material';
import HtmlEditor from 'app/component/html-editor';
import axios from 'axios';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};
const columnsZzah = [
  {
    title: '标题',
    dataIndex: 'zzah02',
    input: text => <div>{text}</div>,
  },
  {
    title: '地址',
    dataIndex: 'zzah05',
    input: text => <div>{text}</div>,
  },
  {
    title: '电话',
    dataIndex: 'zzah13',
    input: text => <div>{text}</div>,
  },
  {
    title: '排序',
    dataIndex: 'px',
    required: true,
    width: 80,
    input: () => <InputNumber />,
  },
];
export const ZzadUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzad();
  const upload = useRef<any>();
  const uploadVideo = useRef<any>();
  const [isModalVisible, setIsModalVisible] = useState<any>(false);
  const [loading, setLoading] = useState<any>(true);
  const material = useRef<any>();
  const listInputZzah = useRef<{ validate: () => boolean }>();
  const [listValueZzah, setListValueZzah] = useState<any[]>([]);
  const [dictsZzah, setDictsZzah] = useState<any>();

  useEffect(() => {
    if (isNew()) {
      axios.get(`zb/api/common/nextSort/zzad`, {}).then(res => {
        setData({
          zzad14: true,
          zzad16: (res && res.data) || 1,
        });
        form.resetFields();
      });
    } else {
      get().then(res => {
        const zzad = res.data.zzad;
        setData(zzad);
        setListValueZzah(res.data.zzahMapList ? res.data.zzahMapList : []);
        console.log(res.data.zzahMapList);
        form.resetFields();
      });
    }
  }, [form, get, isNew]);

  const saveMethod = async () => {
    try {
      if (!upload.current.isDone()) {
        return false;
      }
      const values = await form.validateFields();
      /*if (isEmpty(dictsZzah.data)) {
        message.error('请添加至少一个场地');
        return;
      }
      if (!listInputZzah.current.validate()) {
        return;
      }
      const zzahData = dictsZzah.data.map(d => {
        d.articleId = d.id;
        d.orderNum = d.px;
        return d;
      });*/
      await update({
        zzad: {
          ...data,
          ...values,
          file: upload.current.getData(),
        },
        //zzahList: dictsZzah.data,
        fileVideo: uploadVideo.current.getData(),
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };
  const handelListChangeZzah = useCallback(
    e => {
      setDictsZzah(e);
    },
    [setDictsZzah]
  );

  let map = null;
  const win: any = window;
  let c_marker = null;
  const showMap = (lat, lng) => {
    setIsModalVisible(true);
    setTimeout(function () {
      map = new win.BMapGL.Map('allmap'); // 创建Map实例

      if (lat == null) {
        const geoLocation = new win.BMapGL.Geolocation();
        geoLocation.getCurrentPosition(function (r) {
          map.centerAndZoom(new win.BMapGL.Point(r.point.lng, r.point.lat), 16); // 初始化地图,设置中心点坐标和地图级别
          c_marker = new win.BMapGL.Marker(new win.BMapGL.Point(r.point.lng, r.point.lat)); // 创建标注
          map.addOverlay(c_marker);
          form.setFieldsValue({
            lng: r.point.lng.toFixed(6),
            lat: r.point.lat.toFixed(6),
          });
          // 创建地理编码实例
          const myGeo = new win.BMapGL.Geocoder();
          // 根据坐标得到地址描述
          myGeo.getLocation(new win.BMapGL.Point(form.getFieldValue('lng'), form.getFieldValue('lat')), function (result) {
            if (result) {
              form.setFieldsValue({
                address: result.address,
              });
            }
          });
          setLoading(false);
        });
      } else {
        map.centerAndZoom(new win.BMapGL.Point(lng, lat), 16);
        c_marker = new win.BMapGL.Marker(new win.BMapGL.Point(lng, lat)); // 创建标注
        map.addOverlay(c_marker);
      }
      map.enableScrollWheelZoom(); //启动鼠标滚轮缩放地图
      map.enableKeyboard(); //启动键盘操作地图

      map.addEventListener('click', function (e) {
        if (c_marker !== null) {
          map.removeOverlay(c_marker);
        }
        c_marker = new win.BMapGL.Marker(new win.BMapGL.Point(e.latlng.lng, e.latlng.lat)); // 创建标注
        map.addOverlay(c_marker); // 将标注添加到地图中
        form.setFieldsValue({
          lng: e.latlng.lng.toFixed(6),
          lat: e.latlng.lat.toFixed(6),
        });
        // 创建地理编码实例
        const myGeo = new win.BMapGL.Geocoder();
        // 根据坐标得到地址描述
        myGeo.getLocation(new win.BMapGL.Point(form.getFieldValue('lng'), form.getFieldValue('lat')), function (result) {
          if (result) {
            form.setFieldsValue({
              address: result.address,
            });
          }
        });
      });
    }, 500);
  };

  const coordOk = () => {
    setData({ ...data, zzad04: form.getFieldValue('lat'), zzad05: form.getFieldValue('lng'), zzad06: form.getFieldValue('address') });
    form.setFieldsValue({
      zzad06: form.getFieldValue('address'),
    });
    setIsModalVisible(false);
  };

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  return (
    <UpdateDialog title="团建活动" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item label="套餐分类" name="zzad02" rules={[{ max: 50, message: '超出套餐分类的字数:50!' }]}>
                <DictionarySelecter dictionary="tcfl" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="套餐主题" name="zzad03" rules={[{ max: 200, message: '超出套餐主题的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标x">{data.zzad04}</Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y">{data.zzad05}</Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="地址"
                name="zzad06"
                rules={[{ max: 200, message: '超出地址的字数:200!' }]}
              >
                <Input
                  suffix={
                    <Button type="primary" onClick={() => showMap(data.zzad04, data.zzad05)}>
                      选择位置
                    </Button>
                  }
                />
              </Form.Item>
            </Col>
            <Modal
              title={<div>位置{loading ? <span style={{ color: 'red', marginLeft: '10px' }}>(地图载入，请稍等)</span> : ''}</div>}
              onCancel={() => setIsModalVisible(false)}
              visible={isModalVisible}
              onOk={coordOk}
            >
              <div id="allmap" style={{ height: '55vh', marginTop: '10px' }}></div>
            </Modal>
            <Col>
              <Form.Item label="适合人数" name="zzad07" rules={[{ max: 50, message: '超出适合人数的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="时长" name="zzad08" rules={[{ max: 50, message: '超出时长的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="价格" name="zzad09" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="联系电话" name="zzad15" rules={[{ max: 50, message: '超出联系电话的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="封面图" name="zzad13" rules={[{ max: 100, message: '超出封面图的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzad" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="排序" name="zzad16" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzad14" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="流程安排" name="zzad10" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzad" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="服务说明" name="zzad11" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzad" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="注意事项" name="zzad12" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzad" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={uploadVideo} tableName="zzadVideo" tableId={data.zzad01} showFileName />
      </div>
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={upload} tableName="zzadImage" tableId={data.zzad01} showFileName />
      </div>
      {/*<Divider orientation="left" plain>
        场地
      </Divider>
      <div>
        <PopupSelecter
          value={JSON.stringify(listValueZzah)}
          onChange={d =>
            setListValueZzah(
              d
                ? JSON.parse(d).map((e, index) => {
                    e.px = index + 1;
                    return e;
                  })
                : []
            )
          }
        >
          <ZzahSelector returnRecord={true} />
        </PopupSelecter>
        <h5 style={{ marginTop: '10px' }}>场地</h5>
        <ListInput
          columns={columnsZzah}
          value={listValueZzah}
          rowKey="zzah01"
          ref={listInputZzah}
          onChange={handelListChangeZzah}
          canAdd={false}
          canDelete={false}
          style={{ marginTop: '10px' }}
          type={listValueZzah.length === 0 ? 'text' : 'input'}
        />
      </div>*/}
      <Material ref={material} id={props.match.params.id} type="2" tableName="zzad" />
    </UpdateDialog>
  );
};

export default ZzadUpdateDialog;
