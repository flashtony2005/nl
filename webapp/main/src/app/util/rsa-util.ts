import forge from 'node-forge';

export const RSAUtil = {
  encryptByPublicKey(content, publicKey) {
    const publicK = forge.pki.publicKeyFromPem('-----BEGIN PUBLIC KEY-----\n' + publicKey + '\n-----END PUBLIC KEY-----');
    const encrypted = publicK.encrypt(content);
    return window.btoa(encrypted);
  },
};

export default RSAUtil;
