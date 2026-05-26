export const picjson = (avatarUrl, avatarname, context) => {
  return `{"width": "800px",
    "height": "1200px",
    "background": "#FEF8F3",
    "views": [
           {
        "type": "image",
        "url": "https://zb.infosys-cn.com/data/%E6%88%91%E7%9A%84.png",
        "css": {
          "width": "700.79999999999995px",
          "height": "900px",
          "top": "88.34000000000003px",
          "left": "50px",
          "rotate": "0",
          "borderRadius": "16.911999999999995px",
          "borderWidth": "",
          "borderColor": "#000000",
          "shadow": "",
          "mode": "auto"
        }
      },
      
       {
        "type": "image",
        "url": "${avatarUrl}",
        "css": {
          "width": "120px",
          "height": "120px",
          "top": "110px",
          "left": "330px",
          "rotate": "0",
          "borderRadius": "60px",
          "borderWidth": "",
          "borderColor": "#000000",
          "shadow": "",
          "mode": "scaleToFill"
        }
      },
      
      {
        "type": "text",
        "text": "${avatarname}",
        "css": {
            "color": "#000000",
            "background": "rgba(0,0,0,0)",
            "width": "700.79999999999995px",
            "height": "42.89999999999999px",
            "top": "230px",
            "left": "50.00000000000003px",
            "rotate": "0",
            "borderRadius": "20px",
            "borderWidth": "",
            "borderColor": "#000333",
            "padding": "0rpx",
            "fontSize": "80rpx",
            "fontWeight": "normal",
            "maxLines": "2",
            
            "lineHeight": "43.290000000000006px",
            "textStyle": "fill",
            "textDecoration": "none",
            "fontFamily": "",
            "textAlign": "center"
        }
      },
      {
        "type": "text",
        "text":  "${context}",
        "css": {
          "color": "#000000",
          "background": "rgba(0,0,0,0)",
          "width": "700.99999999999994px",
          "height": "42.89999999999999px",
          "top": "950px",
          "left": "95.00000000000003px",
          "rotate": "0",
          "borderRadius": "20px",
          "borderWidth": "",
          "borderColor": "#000333",
          "shadow": "1 NaN NaN undefined",
          "padding": "0px",
          "fontSize":"40rpx" ,
          "fontWeight": "normal",
          "maxLines": "2",
          "lineHeight": "43.290000000000006px",
          "textStyle": "fill",
          "textDecoration": "none",
          "fontFamily": "",
          "textAlign": "center"
        }
      }
    ] }`;
};

const startTop = 50;
const startLeft = 20;
const gapSize = 70;
const common = {
  left: `${startLeft}rpx`,
  fontSize: '30rpx',
};

export default class Card {
  palette(avatarUrl, avatarname, context, windowWidth) {
    console.log(windowWidth);
    let aa = {
      width: '654rpx',
      height: '1200rpx',
      background: '#fff',
      views: [
        {
          type: 'image',
          url: 'https://zb.infosys-cn.com/data/%E6%88%91%E7%9A%84.png',
          css: {
            width: '654rpx',
            height: '1000rpx',
            top: '0',
            left: '0',
            rotate: '0',
            borderRadius: '16.911999999999995rpx',
            borderWidth: '',
            borderColor: '#000000',
            shadow: '',
            mode: 'auto',
          },
        },
        {
          id: 'text_id_2',
          type: 'text',
          text: avatarname,
          css: [
            {
              top: `${startTop + 2 * gapSize}rpx`,
              align: 'center',
              width: `${windowWidth}px`,
              textAlign: 'center',
              padding: '10rpx',
              scalable: true,
              deletable: true,
            },
            common,
            { left: '300rpx' },
          ],
        },

        {
          id: 'text_id_context',
          type: 'text',
          text: context,
          css: [
            {
              top: `${startTop + 13 * gapSize}rpx`,
              align: 'center',
              width: `${windowWidth * 1.5}rpx`,

              textAlign: 'left',
              padding: '10rpx',
              scalable: true,
              deletable: true,
            },
            common,
            { left: `320rpx` },
          ],
        },
        {
          type: 'image',
          url: avatarUrl,
          css: {
            top: `${startTop + gapSize - 60}rpx`,
            width: '120rpx',
            height: '120rpx',
            borderRadius: '60rpx',
            left: `${windowWidth / 2 - 60}px`,
            rotate: '',
            borderWidth: '',
            borderColor: '#000000',
            shadow: '',
            mode: 'auto',
          },
        },
      ],
    };

    console.log(aa);
    console.log(JSON.stringify(aa));
    return aa;
  }
}
