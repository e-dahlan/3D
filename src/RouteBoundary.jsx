import React from 'react';
export default class RouteBoundary extends React.Component{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){if(!this.state.failed)return this.props.children;const ar=this.props.lang==='ar';return <main className="route-loader"><h2>{ar?'تعذر تحميل المحرر':'Editor could not load'}</h2><p>{ar?'قد يكون هناك تحديث أو اتصال غير مستقر. أعد تحميل الصفحة. المشاريع المحفوظة تبقى محليًا.':'An update or connection problem may have occurred. Reload the page. Saved projects remain on this device.'}</p><button className="nav-button" onClick={()=>location.reload()}>{ar?'إعادة التحميل':'Reload'}</button><a href={new URL(import.meta.env.BASE_URL,location.href).href}>{ar?'العودة للمكتبة':'Return to library'}</a></main>;}
}
