import { useState } from "react";
import { CSSTransition, SwitchTransition } from "react-transition-group";
import { formatDuration, formatNumber } from "@/utils/timeTools";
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
      <CSSTransition key={status.siteState} classNames="fade" timeout={100}>
        {status.siteState !== "wrong" ? (
          status.siteState !== "loading" && siteData ? (
            <div className="sites">
              {siteData.map((site, siteIndex) => (
                <div key={site.id} className={site.status === "ok" ? "site normal" : "site error"} style={{ "--enter-delay": `${Math.min(siteIndex, 16) * 70}ms` }}>
                  <div className="meta">
                    <div className="name">{site.name}</div>
                    {isShowLinks && <CustomLink className="link" iconDom={<LinkTwo />} to={site.url} />}
                    <div className={site.status === "ok" ? "status normal" : site.status === "unknown" ? "status unknown" : "status error"}>
                      <div className="icon" />
                      <span className="tip">{site.status === "ok" ? "正常访问" : site.status === "unknown" ? "状态未知" : "无法访问"}</span>
                    </div>
                  </div>
                  <div className="timeline" onClick={() => showSiteDetails(site)}>
                    {site.daily.map((data, index) => {
                      const { uptime, down, date } = data;
                      const time = date.format;
                      const statusClass = uptime >= 100 ? "normal" : uptime <= 0 && down.times === 0 ? "none" : "error";
                      const tooltipText = uptime >= 100 ? `可用率 ${formatNumber(uptime)}%` : uptime <= 0 && down.times === 0 ? "无数据" : `故障 ${down.times} 次，累计 ${formatDuration(down.duration)}，可用率 ${formatNumber(uptime)}%`;
                      return (
                        <Tooltip key={index} title={<div className="status-tooltip"><div className="time">{time}</div><div className="text">{tooltipText}</div></div>} destroyTooltipOnHide>
                          <div className={"line " + statusClass} style={{ "--bar-delay": `${index * 14}ms` }} />
                        </Tooltip>
                      );
                    })}
                  </div>
                  <div className="summary">
                    <div className="now">今天</div>
                    <div className="note">{site.total.times ? `最近 ${days} 天内故障 ${site.total.times} 次，累计 ${formatDuration(site.total.duration)}，平均可用率 ${site.average}%` : `最近 ${days} 天内可用率 ${site.average}%`}</div>
                    <div className="day">{site.daily[site.daily.length - 1].date.format}</div>
                  </div>
                </div>
              ))}
              <Modal className="site-details" title={siteDetailsData?.name} footer={null} open={siteDetailsShow} onCancel={closeSiteDetails} destroyOnClose>
                <SiteCharts siteData={siteDetailsData} />
              </Modal>
            </div>
          ) : (
            <div className="sites skeleton" aria-busy="true" aria-label="数据加载中">
              {[0, 1, 2, 3, 4].map((i) => (
                <div className="site skeleton-site" key={i} style={{ "--skeleton-delay": `${i * 0.12}s` }}>
                  <div className="meta">
                    <span className="skeleton-block skeleton-name" />
                    <span className="skeleton-block skeleton-status" />
                  </div>
                  <div className="skeleton-bars">
                    {Array.from({ length: 60 }).map((_, j) => (<i key={j} />))}
                  </div>
                  <span className="skeleton-block skeleton-summary" />
                </div>
              ))}
            </div>
          )
        ) : (
          <Result status="error" title="请求失败或接口配置错误" subTitle="请检查环境变量配置或稍后重试" extra={<Button type="primary" onClick={() => window.location.reload()}>点击重试</Button>} />
        )}
      </CSSTransition>
    </SwitchTransition>
  );
};

export default SiteStatus;
