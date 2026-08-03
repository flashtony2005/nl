import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Form, Input, InputNumber, DatePicker, message, Divider, Button, Modal } from 'antd';
import { Row, Col } from 'reactstrap';
import { UpdateDialog, useTable, StateInput, Upload, DictionarySelecter, PopupSelecter, ListInput, UploadField } from 'react-infosys';
import moment from 'moment';
import { tableConfig } from './zzae';
import useZzae from './zzae-hooks';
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
export const ZzaeUpdateDialog = (props: RouteComponentProps<any>) => {
  const [form] = Form.useForm();
  const [data, setData] = useState<any>({});
  const { reload } = useTable(tableConfig);
  const { get, update, onDialogClose, isNew } = useZzae();
  const upload = useRef<any>();
  const uploadVideo = useRef<any>();
  const listInputZzah = useRef<{ validate: () => boolean }>();
  const [listValueZzah, setListValueZzah] = useState<any[]>([]);
  const [dictsZzah, setDictsZzah] = useState<any>();
  const [isModalVisible, setIsModalVisible] = useState<any>(false);
  const [loading, setLoading] = useState<any>(true);
  const material = useRef<any>();

  // 地图实例、标记实例改用ref持久保存
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const win: any = window;

  useEffect(() => {
    if (isNew()) {
      axios.get(`zb/api/common/nextSort/zzae`, {}).then(res => {
        setData({
          zzae13: true,
          zzae16: (res && res.data) || 1,
        });
        form.resetFields();
      });
    } else {
      get().then(res => {
        const zzae = res.data.zzae;
        if (zzae.zzae08) zzae.zzae08 = moment(zzae.zzae08);
        setData(zzae);
        /*setListValueZzah(res.data.zzahMapList ? res.data.zzahMapList : []);
        console.log(res.data.zzahMapList);*/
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
        zzae: {
          ...data,
          ...values,
          file: upload.current.getData(),
        },
        //  zzahList: dictsZzah.data,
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

  // 公共方法：打点 + 回填经纬度 + 逆解析地址
  const setMapPoint = useCallback(
    (lngVal: number | string, latVal: number | string) => {
      const lng = Number(lngVal) || 0;
      const lat = Number(latVal) || 0;
      const point = new win.BMapGL.Point(lng, lat);
      const map = mapRef.current;
      if (!map) return;

      // 清除旧标记
      if (markerRef.current) map.removeOverlay(markerRef.current);
      markerRef.current = new win.BMapGL.Marker(point);
      map.addOverlay(markerRef.current);
      map.centerAndZoom(point, 16);
      map.resize();

      // 回填经纬度到表单
      form.setFieldsValue({
        lng: lng.toFixed(6),
        lat: lat.toFixed(6),
      });

      // 逆地址解析获取详细地址
      const geo = new win.BMapGL.Geocoder();
      geo.getLocation(point, res => {
        if (res) form.setFieldsValue({ address: res.address });
      });
    },
    [form, win]
  );

  // 打开地图弹窗
  const showMap = (lat, lng) => {
    setIsModalVisible(true);
    setLoading(true);

    // 打开弹窗清空上次搜索结果
    const resultDom = document.getElementById('mapSearchResult');
    if (resultDom) resultDom.innerHTML = '';

    setTimeout(() => {
      const mapDom = document.getElementById('allmap');
      if (!mapDom) return;

      // 只在不存在地图实例时初始化，复用实例避免反复创建白屏
      if (!mapRef.current) {
        mapRef.current = new win.BMapGL.Map('allmap');
      }
      const map = mapRef.current;
      map.clearOverlays();
      markerRef.current = null;

      // 有无历史坐标分别处理
      if (lat == null || lng == null) {
        // 无坐标，自动定位
        const geoloc = new win.BMapGL.Geolocation();
        geoloc.getCurrentPosition(res => {
          setMapPoint(res.point.lng, res.point.lat);
          setLoading(false);
        });
      } else {
        // 回填历史坐标
        setMapPoint(lng, lat);
        setLoading(false);
      }

      map.enableScrollWheelZoom();
      map.enableKeyboard();
      map.resize();

      // 移除旧监听再绑定，防止多次绑定点击事件
      const clickEvent = e => setMapPoint(e.latlng.lng, e.latlng.lat);
      map.removeEventListener('click', clickEvent);
      map.addEventListener('click', clickEvent);
    }, 700);
  };

  // 地址搜索
  const searchAddress = (keyword: string) => {
    if (!keyword || !mapRef.current) return;
    const resultBox = document.getElementById('mapSearchResult');
    if (resultBox) resultBox.innerHTML = '';

    const search = new win.BMapGL.LocalSearch(mapRef.current, {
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
    search.search(keyword);

    // 点击右侧列表选中地点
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

  // 关闭弹窗：仅清空标记，保留地图实例
  const closeMapModal = () => {
    setIsModalVisible(false);
    if (mapRef.current) {
      mapRef.current.clearOverlays();
      markerRef.current = null;
    }
  };

  const coordOk = () => {
    setData({
      ...data,
      zzae05: form.getFieldValue('lat'),
      zzae06: form.getFieldValue('lng'),
      zzae07: form.getFieldValue('address'),
    });
    form.setFieldsValue({
      zzae07: form.getFieldValue('address'),
    });
    closeMapModal();
  };

  const onMaterial = () => {
    if (isNew()) toast.info('请先保存数据再上传素材');
    else material.current.show();
  };

  return (
    <UpdateDialog title="找搭子" onClose={onDialogClose} saveMethod={saveMethod}>
      <div>
        <Form form={form} {...layout} initialValues={data}>
          <Row xs={2}>
            <Col>
              <Form.Item label="运动类型" name="zzae02" rules={[{ max: 50, message: '超出运动类型的字数:50!' }]}>
                <DictionarySelecter dictionary="ydlx" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="标题" name="zzae03" rules={[{ max: 100, message: '超出标题的字数:100!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="内容"
                name="zzae04"
                rules={[{ max: 200, message: '超出内容的字数:200!' }]}
              >
                <Input.TextArea rows={5} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标x">{data.zzae05}</Form.Item>
            </Col>
            <Col>
              <Form.Item label="坐标y">{data.zzae06}</Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                labelCol={{ span: 3 }}
                wrapperCol={{ span: 21 }}
                label="地址"
                name="zzae07"
                rules={[{ max: 200, message: '超出地址的字数:200!' }]}
              >
                <Input
                  suffix={
                    <Button type="primary" onClick={() => showMap(data.zzae05, data.zzae06)}>
                      选择位置
                    </Button>
                  }
                />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="联系电话" name="zzae15" rules={[{ max: 200, message: '超出联系电话的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>

            {/* 升级后的地图弹窗：带搜索框+右侧结果面板 */}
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
              <Input.Search placeholder="输入地址搜索地点" allowClear onSearch={searchAddress} style={{ marginBottom: 10 }} />
              <div style={{ display: 'flex', gap: 10, height: '55vh' }}>
                <div id="allmap" style={{ flex: 1, height: '100%' }}></div>
                <div id="mapSearchResult" style={{ width: 260, height: '100%', overflowY: 'auto', border: '1px solid #e8e8e8' }}></div>
              </div>
            </Modal>

            <Col>
              <Form.Item label="时间" name="zzae08" rules={[]}>
                <DatePicker />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="人数" name="zzae09" rules={[{ max: 50, message: '超出人数的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="运动水平" name="zzae10" rules={[{ max: 50, message: '超出运动水平的字数:50!' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="活动链接" name="zzae14" rules={[]}>
                <Input />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="封面图" name="zzae12" rules={[{ max: 100, message: '超出封面图的字数:100!' }]}>
                <UploadField subPath="Upload/Picture/zzae" listType="picture" accept="image/*" />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="排序" name="zzae16" rules={[]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col>
              <Form.Item label="状态" name="zzae13" rules={[]}>
                <StateInput />
              </Form.Item>
            </Col>
            <Col style={{ marginLeft: '140px', marginBottom: '10px' }}>
              <Button type="primary" onClick={onMaterial}>
                素材
              </Button>
            </Col>
            <Col xs={12}>
              <Form.Item labelCol={{ span: 3 }} wrapperCol={{ span: 21 }} label="注意事项" name="zzae11" rules={[]}>
                <HtmlEditor style={{ minHeight: 500 }} id={props.match.params.id} tableName="zzae" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={uploadVideo} tableName="zzaeVideo" tableId={data.zzae01} showFileName />
      </div>
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <div>
        <Upload ref={upload} tableName="zzaeImage" tableId={data.zzae01} showFileName />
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
      <Material ref={material} id={props.match.params.id} type="2" tableName="zzae" />
    </UpdateDialog>
  );
};

export default ZzaeUpdateDialog;
