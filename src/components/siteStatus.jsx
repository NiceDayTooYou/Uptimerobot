import { Tooltip } from "antd";
import { LinkTwo } from "@icon-park/react";
import CustomLink from "@/components/customLink";
import { formatDuration, formatNumber } from "@/utils/timeTools";

const SiteStatus = ({ siteData }) => {
  return !siteData ? (
    <div className="all-site skeleton" aria-busy="true" aria-label="数据加载中">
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
  ) : (
    <div className="all-site">
      {siteData.map((site, siteIndex) => (
        <div key={site.id} className="site" style={{ "--enter-delay": `${Math.min(siteIndex, 16) * 70}ms` }}>
          <div className="meta">
            <span className="name">
              {site.name}
              <CustomLink to={site.url}>
                <LinkTwo theme="outline" size="18" />
              </CustomLink>
            </span>
            <span className={"status " + site.status}>
              <span className="icon" />
              <span className="text">{site.status === "ok" ? "正常访问" : site.status === "down" ? "无法访问" : "状态未知"}</span>
            </span>
          </div>
          <div className="timeline">
            {site.daily.map((data, index) => {
              let tooltipText;
              const time = formatNumber(data.date);
              if (data.uptime >= 100) {
                tooltipText = `${time} 可用率 ${formatNumber(data.uptime)}%`;
              } else if (data.uptime <= 0 && data.down.times === 0) {
                tooltipText = `${time} 无数据`;
              } else {
                tooltipText = `${time} 故障 ${data.down.times} 次，累计 ${formatDuration(data.down.duration)}，可用率 ${formatNumber(data.uptime)}%`;
              }
              return (
                <Tooltip key={index} title={tooltipText} destroyTooltipOnHide>
                  <span className={`line ${data.uptime >= 100 ? "ok" : data.uptime <= 0 && data.down.times === 0 ? "none" : "down"}`} style={{ "--bar-delay": `${index * 14}ms` }} />
                </Tooltip>
              );
            })}
          </div>
          <div className="summary">
            <span className="now">今天</span>
            <span className="tip">{site.total.times ? `最近 60 天内故障 ${site.total.times} 次，累计 ${formatDuration(site.total.duration)}，平均可用率 ${site.average}%` : `最近 60 天内可用率 ${site.average}%`}</span>
            <span className="day">{formatNumber(site.daily[site.daily.length - 1].date)}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SiteStatus;
