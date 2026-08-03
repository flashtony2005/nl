import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, message, Divider, Button, Modal } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, UploadField, PopupSelecter, ListInput } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzag';
import useZzag from './zzag-hooks';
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
export const ZzagUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzag();
  const listInputZzah = useRef<{ validate: () => boolean }>();
  const [listValueZzah, setListValueZzah] = useState<any[]>([]);
  const [dictsZzah, setDictsZzah] = useState<any>();
  const upload = useRef<any>();
  const uploadVideo = useRef<any>();
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const material = useRef<any>();

  // 地图实例、标记实例持久化
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const win: any = window;

  useEffect(() => {
    if (isNew()) {
      axios.get(`zb/api/common/nextSort/zzag`, {}).then(res => {
        setData({
          zzag12: true,
          zzag14: (res && res.data) || 1,
        });
        form.resetFields();
      });
    } else {
      get().then(res => {
        const zzag = res.data.zzag;
        if (zzag.zzag06) zzag.zzag06 = moment(zzag.zzag06);
        if (zzag.zzag07) zzag.zzag07 = moment(zzag.zzag07);
        setData(zzag);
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
      await update({
        zzag: {
          ...data,
          ...values,
          file: upload.current.getData(),
        },
        fileVideo: uploadVideo.current.getData(),
      }).then(reload);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handelListChangeZzah = useCallback(e => {
    setDictsZzah(e);
  }, []);

  /**
   * 公共打点方法：打点 + 回填经纬度 + 逆地址解析
   */
  const setMapPoint = useCallback(
    (lngVal: string | number, latVal: string | number) => {
      const lng = Number(lngVal);
      const lat = Number(latVal);
      if (isNaN(lng) || isNaN(lat)) return;

      const point = new win.BMapGL.Point(lng, lat);
      const map = mapRef.current;
      if (!map) return;

      // 清除旧标记
      if (markerRef.current) map.removeOverlay(markerRef.current);
      markerRef.current = new win.BMapGL.Marker(point);
      map.addOverlay(markerRef.current);
      map.centerAndZoom(point, 16);
      map.resize();

      // 回填经纬度到表单隐藏字段
      form.setFieldsValue({
        lng: lng.toFixed(6),
        lat: lat.toFixed(6),
      });

      // 逆地理编码获取地址
      const geo = new win.BMapGL.Geocoder();
      geo.getLocation(point, result => {
        if (result?.address) {
          form.setFieldsValue({ address: result.address });
        }
      });
    },
    [form, win]
  );

  // 打开地图弹窗
  const showMap = (lat: string | number | null, lng: string | number | null) => {
    setIsModalVisible(true);
    setLoading(true);

    // 清空上次搜索结果
    const resultBox = document.getElementById('mapSearchResult');
    if (resultBox) resultBox.innerHTML = '';

    setTimeout(() => {
      const mapDom = document.getElementById('allmap');
      if (!mapDom) return;

      // 只初始化一次地图实例
      if (!mapRef.current) {
        mapRef.current = new win.BMapGL.Map('allmap');
      }
      const map = mapRef.current;
      map.clearOverlays();
      markerRef.current = null;

      // 存在历史坐标则定位，不存在自动获取当前位置
      if (lat == null || lng == null || lat === '' || lng === '') {
        const geoloc = new win.BMapGL.Geolocation();
        geoloc.getCurrentPosition(res => {
          setMapPoint(res.point.lng, res.point.lat);
          setLoading(false);
        });
      } else {
        setMapPoint(lng, lat);
        setLoading(false);
      }

      map.enableScrollWheelZoom(true);
      map.enableKeyboard(true);
      map.resize();

      // 移除旧事件避免重复绑定
      const clickHandler = e => setMapPoint(e.latlng.lng, e.latlng.lat);
      map.removeEventListener('click', clickHandler);
      map.addEventListener('click', clickHandler);
    }, 700);
  };

  // 地址搜索
  const searchAddress = (keyword: string) => {
    if (!keyword || !mapRef.current) return;
    const resultBox = document.getElementById('mapSearchResult');
    if (resultBox) resultBox.innerHTML = '';

    const localSearch = new win.BMapGL.LocalSearch(mapRef.current, {
      renderOptions: { map: mapRef.current, panel: 'mapSearchResult' },
      pageCapacity: 10,
      onMarkersSet: pois => {
        pois.forEach(item => {
          item.marker.addEventListener('click', () => {
            setMapPoint(item.point.lng, item.point.lat);
          });
        });
      },
    });
    localSearch.search(keyword);

    // 点击右侧搜索列表选中点位
    setTimeout(() => {
      const panel = document.getElementById('mapSearchResult');
      if (!panel) return;
      panel.onclick = ev => {
        const target = ev.target.closest('.BMapGL_poi_item');
        if (!target) return;
        setMapPoint(target.dataset.lng, target.dataset.lat);
      };
    }, 300);
  };

  // 关闭地图弹窗
  const closeMapModal = () => {
    setIsModalVisible(false);
    if (mapRef.current) {
      mapRef.current.clearOverlays();
      markerRef.current = null;
    }
  };

  // 确认点位回填主表单
  const coordOk = () => {
    setData({
      ...data,
      zzag03: form.getFieldValue('lat'),
      zzag04: form.getFieldValue('lng'),
      zzag05: form.getFieldValue('address'),
    });
    form.setFieldsValue({
      zzag05: form.getFieldValue('address'),
    });
    closeMapModal();
  };

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  return (
    <UpdateDialog title="赛事活动" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="标题名称"
                name="zzag02"
                rules={[{ max: 100, message: '超出标题名称的字数:100!' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标x">{data.zzag03 || '-'}</Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y">{data.zzag04 || '-'}</Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="地址"
                name="zzag05"
                rules={[{ max: 200, message: '超出地址的字数:200!' }]}
              >
                <Input
                  suffix={
                    <Button type="primary" onClick={() => showMap(data.zzag03, data.zzag04)}>
                      选择位置
                    </Button>
                  }
                />
              </Form.Item>
            </Col>

            {/* 升级后的地图弹窗：带搜索框+结果侧边栏 */}
            <Modal
              title={
                <>
                  位置选择
                  {loading && <span style={{ color: 'red', marginLeft: 10 }}>(地图载入，请稍等)</span>}
                </>
              }
              onCancel={closeMapModal}
              visible={isModalVisible}
              onOk={coordOk}
              width={920}
            >
              <Input.Search
                placeholder="输入地址搜索地点"
                allowClear
                enterButton="搜索"
                onSearch={searchAddress}
                style={{ marginBottom: 12 }}
              />
              <div style={{ display: 'flex', gap: 12, height: '55vh' }}>
                <div id="allmap" style={{ flex: 1, height: '100%', border: '1px solid #e8e8e8' }}></div>
                <div id="mapSearchResult" style={{ width: 260, height: '100%', overflowY: 'auto', border: '1px solid #e8e8e8' }}></div>
              </div>
            </Modal>

            <Col>
              <Form.Item label="联系电话" name="zzag13" rules={[{ max: 200, message: '超出联系电话的字数:200!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="活动开始日期" name="zzag06">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="活动结束日期" name="zzag07">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="封面图" name="zzag11" rules={[{ max: 100, message: '超出封面图的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzag" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="排序" name="zzag14">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzag12">
                <StateInput />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="详情介绍" name="zzag08">
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzag" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="成绩查询" name="zzag09">
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzag" />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="往期精彩" name="zzag10">
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzag" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>

      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={uploadVideo} tableName="zzagVideo" tableId={data.zzag01} showFileName />
      </div>
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={upload} tableName="zzagImage" tableId={data.zzag01} showFileName />
      </div>

      {/* 场地模块保留注释状态 */}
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

      <Material ref={material} id={props.match.params.id} type="2" tableName="zzag" />
    </UpdateDialog>
  );
};

export default ZzagUpdateDialog;
