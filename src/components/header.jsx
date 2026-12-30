import { useState } from "react";
import { observer } from "mobx-react-lite";
import { CSSTransition, SwitchTransition } from "react-transition-group";
import { formatTimestamp } from "@/utils/timeTools";
import { Refresh } from "@icon-park/react";
import { message } from "antd";
import CountUp from "react-countup";
import useStores from "@/hooks/useStores";

const Header = observer(({ getSiteData, siteData }) => {
  const [messageApi, contextHolder] = message.useMessage();
  const { status, cache } = useStores();
  const [lastClickTime, setLastClickTime] = useState(0);
  const siteName = import.meta.env.VITE_SITE_NAME;
  const statusNames = {
    loading: "站点状态加载中",
    error: "部分站点出现异常",
    allError: "全部站点出现异常",
    normal: "所有站点运行正常",
    wrong: "数据请求失败",
  };
  const refreshStatus = () => {
    const currentTime = Date.now();
    if (currentTime - lastClickTime < 60000) {
      messageApi.open({ key: "updata", type: "warning", content: "请稍后再尝试刷新" });
      return false; }
    cache.changeSiteData(null);
    getSiteData();
    setLastClickTime(currentTime);
  };
  const overview = status.siteOverview;
  const average = siteData && siteData.length ? siteData.reduce((sum, site) => sum + (parseFloat(site.average) || 0), 0) / siteData.length : 0;
  const ringCircumference = 2 * Math.PI * 34;
  return (
    <header id="header" className={status.siteState}>
      {contextHolder}
      <SwitchTransition mode="out-in">
        <CSSTransition key={status.siteState} classNames="fade" timeout={300}>
          <div className={`cover ${status.siteState}`} />
        </CSSTransition>
      </SwitchTransition>
      <div className="container">
        <div className="menu">
          <span className="logo">{siteName}</span>
        </div>
        <div className="status">
          <div className={`icon ${status.siteState}`} />
          <div className="r-text">
            <SwitchTransition mode="out-in">
              <CSSTransition key={status.siteState} classNames="fade" timeout={300}>
                <div className="text">{statusNames[status.siteState]}</div>
              </CSSTransition>
            </SwitchTransition>
            <div className="tip">
              <SwitchTransition mode="out-in">
                <CSSTransition key={status.siteState} classNames="fade" timeout={300}>
                  {status.siteState === "loading" ? (
                    <span className="loading">数据加载中...</span>
                  ) : status.siteState === "wrong" ? (
                    <span className="wrong">数据获取失败，请检查接口配置</span>
                  ) : (
                    <div className="time">
                      <span className="last-update">{`上次更新于 ${formatTimestamp(cache.siteData?.timestamp).justTime}`}</span>
                      <div className="update">
                        <span>更新频率 5 分钟</span>
                        <Refresh className="refresh" onClick={refreshStatus} />
                      </div>
                    </div>
                  )}
                </CSSTransition>
              </SwitchTransition>
            </div>
          </div>
          <SwitchTransition mode="out-in">
            <CSSTransition key={status.siteOverview} classNames="fade" timeout={300}>
              {status.siteOverview ? (
                <div className="overview">
                  <div className="count">
                    <span className="name">站点总数</span>
                    <CountUp className="num" end={status.siteOverview.count} duration={1} />
                  </div>
                  <div className="status-num">
                    <div className="ok-count">
                      <span className="name">正常</span>
                      <CountUp className="num" end={status.siteOverview.okCount} duration={1} />
                    </div>
                    <div className="down-count">
                      <span className="name">异常</span>
                      <span className="num"><CountUp end={status.siteOverview.downCount} duration={1} /></span>
                    </div>
                    {status.siteOverview.unknownCount !== 0 && (
                      <div className="unknownCount-count">
                        <span className="name">未知</span>
                        <span className="num"><CountUp end={status.siteOverview.unknownCount} duration={1} /></span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="overview" />
              )}
            </CSSTransition>
          </SwitchTransition>
        </div>
        <div className="dashboard" aria-label="站点汇总仪表">
          <div className="dashboard-ring">
            <svg viewBox="0 0 84 84" aria-hidden="true">
              <circle className="ring-track" cx="42" cy="42" r="34" />
              <circle className="ring-value" cx="42" cy="42" r="34" strokeDasharray={ringCircumference} strokeDashoffset={ringCircumference * (1 - Math.min(average, 100) / 100)} />
            </svg>
            <div className="ring-center">
              <strong>{siteData ? <CountUp end={average} decimals={2} duration={1.2} /> : "--"}<small>%</small></strong>
              <span>平均可用率</span>
            </div>
          </div>
          <div className="dashboard-metrics">
            <div className="metric">
              <strong>{overview ? <CountUp end={overview.okCount || 0} duration={1} /> : "--"}<small>/{overview?.count ?? "--"}</small></strong>
              <span>正常站点</span>
            </div>
            <div className="metric">
              <strong>{overview ? <CountUp end={overview.count || 0} duration={1} /> : "--"}</strong>
              <span>站点总数</span>
            </div>
            <div className="metric metric-down">
              <strong>{overview ? <CountUp end={overview.downCount || 0} duration={1} /> : "--"}</strong>
              <span>故障站点</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
});

export default Header;
