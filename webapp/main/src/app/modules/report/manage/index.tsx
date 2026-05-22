import './index.scss';

import React, { useEffect } from 'react';
import { useApp, useAuth } from 'react-infosys';

const DocsPage = () => {
  const { loading } = useApp();
  const { token } = useAuth();

  useEffect(() => {
    loading.start();
    const t = setTimeout(() => {
      const jimuHeader = window.frames[0].document.getElementsByClassName('jimu-header');
      if (jimuHeader && jimuHeader.length > 0) {
        jimuHeader[0].parentElement.remove();
        document.getElementById('frame1').style.display = 'block';
        loading.stop();
      }
    }, 1000);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <div className="full-content">
        <iframe src={`/report/jmreport/list?token=${token}`} title="报表管理" seamless style={{ display: 'none' }} id="frame1" />
      </div>
    </>
  );
};

export default DocsPage;
