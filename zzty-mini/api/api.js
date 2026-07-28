const { request } = require('../utils/request');

const { baseURL, exUrl, download, thumb, thumb512 } = require('../config/config');
//export const exUrl = 'zb/api/web';
export const filepath = way => {
  return `${baseURL + download + way}`;
};
export const filethumbpath = way => {
  return `${baseURL + thumb + way}`;
};
export const filethumb512path = way => {
  return `${baseURL + thumb512 + way}`;
};

/**
 * 所有频道
 *
 * @return 所有频道
 */
export const channels = () => {
  //console.log(`${exUrl}/channel/`);
  return request.get(`${exUrl}/channels`);
};

/**
 * 频道信息
 *
 * @param id 频道id
 * @return 频道信息
 */
export const channel = id => {
  return request.get(`${exUrl}/channel/${id}`);
};

/**
 * 频道所有标示点
 *
 * @param id 频道id
 * @return 频道所有标示点
 */
export const channelMarkers = id => {
  return request.get(`${exUrl}/channel/${id}/markers`);
};

/**
 * 所有标示点
 *
 * @return 所有标示点
 */
export const markers = () => {
  return request.get(`${exUrl}/markers`);
};

/**
 * 标示点信息
 *
 * @param id 标示点id
 * @return 标示点信息
 */
export const marker = id => {
  return request.get(`${exUrl}/marker/${id}`);
};

/**
 * 所有线路
 *
 * @return 所有线路
 */
export const routers = () => {
  //console.log( `${exUrl}/routers`);
  return request.get(`${exUrl}/routers`);
};

/**
 * 线路信息
 *
 * @param id 线路id
 * @return 线路信息
 */
export const router = id => {
  return request.get(`${exUrl}/router/${id}`);
};

/**
 * 线路所有标示点
 *
 * @param id 线路id
 * @return 线路所有标示点
 */
export const routerMarkers = id => {
  return request.get(`${exUrl}/router/${id}/markers`);
};

export const hots = id => {
  return request.get(`${exUrl}/markerCategoryMapping/${id}`);
};

export const articlehots = id => {
  return request.get(`${exUrl}/articleCategoryMapping/${id}`);
};
export const zzaaListApi = (limit, zzaa03) => {
  return request.get(`${exUrl}/zzaaList/${limit || 0}?zzaa03=${zzaa03 || '0'}`);
};
export const zzahListApi = (limit, code, zzah02) => {
  return request.get(`${exUrl}/zzahList/${limit || 0}?code=${code || ''}&zzah02=${zzah02 || ''}`);
};
export const zzaeListApi = (limit, code, zzae03) => {
  return request.get(`${exUrl}/zzaeList/${limit || 0}?code=${code || '01'}&zzae03=${zzae03 || ''}`);
};
export const zzagListApi = (limit, zzag02) => {
  return request.get(`${exUrl}/zzagList/${limit || 0}?zzag02=${zzag02 || ''}`);
};
export const zzabApi = id => {
  return request.get(`${exUrl}/zzab/${id}`);
};
export const zzacApi = id => {
  return request.get(`${exUrl}/zzac/${id}`);
};
export const zzadApi = id => {
  return request.get(`${exUrl}/zzad/${id}`);
};
export const zzafApi = id => {
  return request.get(`${exUrl}/zzaf/${id}`);
};
export const zzaeApi = id => {
  return request.get(`${exUrl}/zzae/${id}`);
};
export const zzagApi = id => {
  return request.get(`${exUrl}/zzag/${id}`);
};
export const zzahApi = id => {
  return request.get(`${exUrl}/zzah/${id}`);
};
export const zzaiApi = id => {
  return request.get(`${exUrl}/zzai/${id}`);
};
export const zzajApi = id => {
  return request.get(`${exUrl}/zzaj/${id}`);
};
export const zzakApi = id => {
  return request.get(`${exUrl}/zzak/${id}`);
};
export const zzabListApi = (zzab02, zzab03, zzab04) => {
  return request.get(`${exUrl}/zzabList/${zzab02}/${zzab03}?zzab04=${zzab04 || ''}`);
};
export const zzacListApi = (limit, zzac03) => {
  return request.get(`${exUrl}/zzacList/${limit}?zzac03=${zzac03}`);
};
export const zzadListApi = (limit, zzad03) => {
  return request.get(`${exUrl}/zzadList/${limit}?zzad03=${zzad03}`);
};
export const zzakListApi = (zzak02, zzak06) => {
  return request.get(`${exUrl}/zzakList/${zzak02}?zzak06=${zzak06 || ''}`);
};
export const hotCourseApi = () => {
  return request.get(`${exUrl}/getHotCourse`);
};

export const article = id => {
  return request.get(`${exUrl}/article/${id}`);
};
export const getDict = code => {
  return request.get(`${exUrl}/getDict/${code}`);
};
export const getFileList = (table, id) => {
  return request.get(`${exUrl}/getFileList/${table}/${id}`);
};
export const searchMarkers = (id, key) => {
  return request.post(`${exUrl}/searchMarkers?channelId=${id}`, { keyword: key });
};
