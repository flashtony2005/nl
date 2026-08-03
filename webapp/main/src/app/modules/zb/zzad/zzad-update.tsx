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

  // 地图实例Ref（替换全局变量，避免多次创建空白）
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const win: any = window;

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

  // 统一设置点位 + 逆地址解析，修复toFixed报错
  const setPointAndAddress = useCallback(
    (lngVal: string | number, latVal: string | number) => {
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

      // 回填经纬度
      form.setFieldsValue({
        lng: lng.toFixed(6),
        lat: lat.toFixed(6),
      });

      // 逆地址解析获取地址
      const myGeo = new win.BMapGL.Geocoder();
      myGeo.getLocation(point, result => {
        if (result) form.setFieldsValue({ address: result.address });
      });
    },
    [form, win]
  );

  // 打开地图弹窗
  const showMap = (lat, lng) => {
    setIsModalVisible(true);
    setLoading(true);

    // 打开弹窗立刻清空上次搜索结果（解决残留旧记录）
    const resultBox = document.getElementById('mapSearchResult');
    if (resultBox) resultBox.innerHTML = '';

    setTimeout(() => {
      const mapDom = document.getElementById('allmap');
      if (!mapDom) return;

      // 不存在地图实例才初始化，复用实例避免空白
      if (!mapRef.current) {
        mapRef.current = new win.BMapGL.Map('allmap');
      }
      const map = mapRef.current;
      map.clearOverlays();
      markerRef.current = null;

      // 有无坐标分别初始化
      if (lat == null || lng == null) {
        const geoLocation = new win.BMapGL.Geolocation();
        geoLocation.getCurrentPosition(r => {
          setPointAndAddress(r.point.lng, r.point.lat);
          setLoading(false);
        });
      } else {
        setPointAndAddress(lng, lat);
        setLoading(false);
      }

      map.enableScrollWheelZoom();
      map.enableKeyboard();
      map.resize();

      // 防止重复绑定点击事件
      const mapClickHandler = e => setPointAndAddress(e.latlng.lng, e.latlng.lat);
      map.removeEventListener('click', mapClickHandler);
      map.addEventListener('click', mapClickHandler);
    }, 800);
  };

  // 地址搜索逻辑
  const handleSearchAddress = (keyword: string) => {
    if (!keyword || !mapRef.current) return;
    // 每次搜索清空结果面板
    const resultBox = document.getElementById('mapSearchResult');
    if (resultBox) resultBox.innerHTML = '';

    const localSearch = new win.BMapGL.LocalSearch(mapRef.current, {
      renderOptions: { map: mapRef.current, panel: 'mapSearchResult' },
      pageCapacity: 10,
      onMarkersSet: pois => {
        pois.forEach(poi => {
          poi.marker.addEventListener('click', () => {
            setPointAndAddress(poi.point.lng, poi.point.lat);
          });
        });
      },
    });
    localSearch.search(keyword);

    // 点击右侧列表选中坐标
    setTimeout(() => {
      const panel = document.getElementById('mapSearchResult');
      if (!panel) return;
      panel.onclick = ev => {
        const target = ev.target as HTMLElement;
        const item = target.closest('.BMapGL_poi_item');
        if (!item) return;
        setPointAndAddress(item.dataset.lng, item.dataset.lat);
      };
    }, 300);
  };

  // 关闭弹窗：只清空标记，保留地图实例
  const closeModal = () => {
    setIsModalVisible(false);
    if (mapRef.current) {
      mapRef.current.clearOverlays();
      markerRef.current = null;
    }
  };

  const coordOk = () => {
    setData({
      ...data,
      zzad04: form.getFieldValue('lat'),
      zzad05: form.getFieldValue('lng'),
      zzad06: form.getFieldValue('address'),
    });
    form.setFieldsValue({
      zzad06: form.getFieldValue('address'),
    });
    closeModal();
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

            {/* 地图弹窗：新增搜索框+右侧结果面板，移除destroyOnClose */}
            <Modal
              title={
                <>
                  位置选择
                  {loading && <span style={{ color: 'red', marginLeft: 10 }}>(地图载入，请稍等)</span>}
                </>
              }
              onCancel={closeModal}
              visible={isModalVisible}
              onOk={coordOk}
              width={920}
            >
              <Input.Search placeholder="输入地址搜索位置" allowClear onSearch={handleSearchAddress} style={{ marginBottom: 10 }} />
              <div style={{ display: 'flex', gap: 10, height: '55vh' }}>
                <div id="allmap" style={{ flex: 1, height: '100%' }}></div>
                <div id="mapSearchResult" style={{ width: 260, height: '100%', overflowY: 'auto', border: '1px solid #e8e8e8' }}></div>
              </div>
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
