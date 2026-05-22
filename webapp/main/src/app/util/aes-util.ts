import AES from 'crypto-js/aes';
import modeECB from 'crypto-js/mode-ecb';
import encUtf8 from 'crypto-js/enc-utf8';
import padPkcs7 from 'crypto-js/pad-pkcs7';

export const AESUtil = {
  /**
   * AES加密方法
   * @param content 要加密的字符串
   * @param secretKey 密钥，必须由16位字符组成
   * @returns {string} 加密结果
   */
  aesEncrypt(content, secretKey) {
    const key = encUtf8.parse(secretKey);
    const srcs = encUtf8.parse(content);
    const encrypted = AES.encrypt(srcs, key, { mode: modeECB, padding: padPkcs7 });
    return encrypted.toString();
  },

  /**
   * 解密方法
   * @param encryptStr 密文
   * @param secretKey 密钥，必须由16位字符组成
   * @returns {string} 明文
   */
  aesDecrypt(encryptStr, secretKey) {
    const key = encUtf8.parse(secretKey);
    const decrypt = AES.decrypt(encryptStr, key, { mode: modeECB, padding: padPkcs7 });
    return encUtf8.stringify(decrypt).toString();
  },
};

export default AESUtil;
