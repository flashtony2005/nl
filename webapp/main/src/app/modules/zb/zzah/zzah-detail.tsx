import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Row, Descriptions, Divider } from 'antd';
import { DetailDialog, DetailField, DateFormat, NumberFormat, StateText, Upload, DictionaryText, UploadFieldImage } from 'react-infosys';
import useZzah from './zzah-hooks';

export const ZzahDetail = (props: { data: any }) => {
  const { data = {} } = props;

  return (
    <>
      <Descriptions>
        <Descriptions.Item label="标题">{data.zzah02}</Descriptions.Item>
        <Descriptions.Item label="类型">
          <DictionaryText dictionary="zzah_zzah14" value={data.zzah14} />
        </Descriptions.Item>
        <Descriptions.Item label="坐标x">{data.zzah03}</Descriptions.Item>
        <Descriptions.Item label="坐标y">{data.zzah04}</Descriptions.Item>
        <Descriptions.Item label="地址">{data.zzah05}</Descriptions.Item>
        <Descriptions.Item label="联系电话">{data.zzah13}</Descriptions.Item>
        <Descriptions.Item label="内容" span={3}>
          {data.zzah06}
        </Descriptions.Item>
        <Descriptions.Item label="开放时间">{data.zzah07}</Descriptions.Item>
        <Descriptions.Item label="封面图">
          <UploadFieldImage value={data.zzah11} height={50} />
        </Descriptions.Item>
        <Descriptions.Item label="排序">{data.zzah15}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <StateText value={data.zzah12} />
        </Descriptions.Item>
        <Descriptions.Item label="ID" span={2}>
          {data.zzah01}
        </Descriptions.Item>
        <Descriptions.Item label="场地介绍" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzah08 }} className="content-html" />
        </Descriptions.Item>
        <Descriptions.Item label="收费标准" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzah09 }} className="content-html" />
        </Descriptions.Item>
        <Descriptions.Item label="注意事项" span={3}>
          <span dangerouslySetInnerHTML={{ __html: data.zzah10 }} className="content-html" />
        </Descriptions.Item>
      </Descriptions>
      <Divider orientation="left" plain>
        视频集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzahVideo" tableId={data.zzah01} showFileName readonly />
      <Divider orientation="left" plain>
        图片集（小程序详情顶部显示）
      </Divider>
      <Upload tableName="zzahImage" tableId={data.zzah01} showFileName readonly />
    </>
  );
};

export const ZzahDetailDialog = (props: RouteComponentProps<any>) => {
  const [data, setData] = useState<any>({});
  const { get, onDialogClose } = useZzah();

  useEffect(() => {
    get().then(res => {
      setData(res.data.zzah);
    });
  }, [get]);

  return (
    <DetailDialog title="场地预约" onClose={onDialogClose}>
      <div>
        <ZzahDetail data={data} />
        {/* <div>
          <h5>附件</h5>
          <Upload tableName="zzah" tableId={data.zzah01} showFileName readonly />
        </div>*/}
      </div>
    </DetailDialog>
  );
};

export default ZzahDetailDialog;
