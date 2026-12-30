import { useState } from "react";
import { SwitchTransition, CSSTransition } from "react-transition-group";
import { formatNumber, formatDuration } from "@/utils/time";
import { LinkTwo } from "@icon-park/react";
import { Tooltip, Button, Result, Modal } from "antd";
import CustomLink from "@/components/customLink";
import SiteCharts from "@/components/siteCharts";

const SiteStatus = ({ siteData, days, status }) => {
  const [siteDetailsShow, setSiteDetailsShow] = useState(false);
  const [siteDetailsData, setSiteDetailsData] = useState(null);
  const isShowLinks = import.meta.env.VITE_SHOW_LINKS === "true";
  const showSiteDetails = (data) => {
    setSiteDetailsShow(true);
    setSiteDetailsData(data);
  };
  const closeSiteDetails = () => {
    setSiteDetailsShow(false);
    setSiteDetailsData(null);
  };
  return (
    <SwitchTransition mode="out-in">
      <CSSTransition key={status.siteState} classNames="fade" timeout={300}>
        <div className="container">
          {status.siteState === "loading" ? (
            <div className="sites skeleton" aria-busy="true" aria-label="数据加载中">
              {[0, 1, 2, 3, 4].map((i) => (
                <div className="site skeleton-site" key={i} style={{ "--skeleton-delay": `${i * 0.12}s` }}>
                  <div className="meta">
                    <span className="skeleton-block skeleton-name" />
                    <span className="skeleton-block skeleton-status" />
                  </div>
                  <div className="skeleton-bars">
                    {Array.from({ length: 60 }).map((_, j) => (
                      <i key={j} />
                    ))}
                  </div>
                  <span className="skeleton-block skeleton-summary" />
                </div>
              ))}
            </div>
          ) : status.siteState === "error" ? (
            <Result status="error" title="请求失败或接口配置错误" subTitle="请检查环境变量配置或稍后重试" />
          ) : status.siteState === "warn" ? (
            <Result status="warning" title="暂无数据" subTitle="请检查 UptimeRobot 配置" />
          ) : (
            <div className="sites">
              {siteData?.map((site, siteIndex) => (
                <div key={site.id} className={`site ${site.status === 2 ? "normal" : site.status === 9 ? "error" : "unknown"}`} style={{ "--enter-delay": `${Math.min(siteIndex, 16) * 70}ms` }}>
                  <div className="meta">
                    <span className="name" style={{ cursor: "pointer" }} onClick={() => showSiteDetails(site)}>
                      {site.name}
                      {isShowLinks && <CustomLink className="link" href={site.url} icon={<LinkTwo />} />}
                    </span>
                    <span className="status">
                      <i />
                      {site.status === 2 ? "正常访问" : site.status === 9 ? "无法访问" : "状态未知"}
                    </span>
                  </div>
                  <div className="timeline">
                    {site.daily.map((data, index) => {
                      const time = formatNumber(data.date);
                      let statusClass = "none";
                      let statusText = "无数据";
                      if (data.uptime >= 100) {
                        statusClass = "ok";
                        statusText = `可用率 ${formatNumber(data.uptime)}%`;
                      } else if (data.uptime <= 0 && data.down.times === 0) {
                        statusClass = "none";
                        statusText = "无数据";
                      } else {
                        statusClass = "down";
                        statusText = `故障 ${data.down.times} 次，累计 ${formatDuration(data.down.duration)}，可用率 ${formatNumber(data.uptime)}%`;
                      }
                      return (
                        <Tooltip key={index} title={`${time} ${statusText}`}>
                          <i className={statusClass} style={{ "--bar-delay": `${index * 14}ms` }} />
                        </Tooltip>
                      );
                    })}
                  </div>
                  <div className="summary">
                    <span className="summary-now">今天</span>
                    <span className="summary-tip">最近 {days} 天内{site.total.times ? `故障 ${site.total.times} 次，累计 ${formatDuration(site.total.duration)}，` : "可用率 "}{site.average}%</span>
                    <span className="summary-day">{formatNumber(site.daily[site.daily.length - 1].date)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Modal title={siteDetailsData?.name} open={siteDetailsShow} footer={null} onCancel={closeSiteDetails} destroyOnClose>
            <SiteCharts siteData={siteDetailsData} />
          </Modal>
        </div>
      </CSSTransition>
    </SwitchTransition>
  );
};

export default SiteStatus;
