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
export const zzagListApi = type => {
  return request.get(`${exUrl}/zzagList/${type}`);
};
export const zzabApi = id => {
  return request.get(`${exUrl}/zzab/${id}`);
};
export const zzabListApi = type => {
  return request.get(`${exUrl}/zzabList/${type}`);
};
export const hotCourseApi = () => {
  return request.get(`${exUrl}/getHotCourse`);
};

export const article = id => {
  return request.get(`${exUrl}/article/${id}`);
};
export const searchMarkers = (id, key) => {
  return request.post(`${exUrl}/searchMarkers?channelId=${id}`, { keyword: key });
};
