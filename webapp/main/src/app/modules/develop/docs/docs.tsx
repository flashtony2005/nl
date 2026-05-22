import './docs.scss';

import React from 'react';

const DocsPage = () => (
  <div className="full-content">
    <iframe src="../swagger-ui/index.html" title="Swagger UI" seamless />
  </div>
);

export default DocsPage;
