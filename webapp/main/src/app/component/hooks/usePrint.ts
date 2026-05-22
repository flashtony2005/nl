import axios, { AxiosRequestConfig } from 'axios';

export const usePrint = () => {
  return {
    print(path, config?: AxiosRequestConfig) {
      axios.get(path, config).then(res => {
        const blob = new Blob([res.data], { type: 'text/html' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.click();
      });
    },
  };
};

export default usePrint;
