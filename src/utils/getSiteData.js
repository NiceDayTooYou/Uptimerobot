import { formatNumber } from "./timeTools";
import axios from "axios";
import dayjs from "dayjs";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fetchWithRetry = async (postdata) => { let lastError = null;
  for (let attempt = 0; attempt < 3; attempt++) { try {
      const response = await axios.post("https://api.uptimerobot.com/v2/getMonitors", postdata, { timeout: 8000 });
      if (response?.data?.stat !== "ok" || !Array.isArray(response?.data?.monitors)) throw new Error("UptimeRobot API response invalid");
      return response; } catch (error) { lastError = error; if (attempt < 2) await sleep(800 * (attempt + 1)); } }
  throw lastError; };
export const getSiteData = async (apikey, days, cache, status) => { try {
    status.changeSiteState("loading");
    const dates = []; const today = dayjs(new Date().setHours(0, 0, 0, 0));
    for (let d = 0; d < days; d++) dates.push(today.subtract(d, "day"));
    const ranges = dates.map((date) => date.unix() + "_" + date.add(1, "day").unix());
    const start = dates[dates.length - 1].unix(); const end = dates[0].add(1, "day").unix();
    ranges.push(start + "_" + end);
    if (Array.isArray(cache?.siteData?.data) && cache.siteData.data.length && Date.now() - cache.siteData.timestamp < 60000) {
      await sleep(500); const processedData = dataProcessing(cache.siteData.data, dates); changeSite(processedData, status); return processedData; }
    const postdata = { api_key: apikey, format: "json", logs: 1, log_types: "1-2", logs_start_date: start, logs_end_date: end, custom_uptime_ranges: ranges.join("-"), custom_uptime_ratios: 60 };
    const response = await fetchWithRetry(postdata); const monitors = response.data.monitors;
    if (!monitors.length) throw new Error("UptimeRobot monitors empty");
    cache.changeSiteData({ data: monitors, timestamp: Date.now() });
    const processedData = dataProcessing(monitors, dates); changeSite(processedData, status); return processedData;
  } catch (error) { console.error("getSiteData", error?.message || error);
    if (Array.isArray(cache?.siteData?.data) && cache.siteData.data.length) {
      const dates = []; const today = dayjs(new Date().setHours(0, 0, 0, 0));
      for (let d = 0; d < days; d++) dates.push(today.subtract(d, "day"));
      const processedData = dataProcessing(cache.siteData.data, dates); changeSite(processedData, status); return processedData; }
    status.changeSiteState("error"); return false; } };
const splitDowntime = (logs, dates) => { const byDate = {};
  dates.forEach((date) => { byDate[date.format("YYYY-MM-DD")] = { down: 0, times: 0 }; });
  (logs || []).filter((log) => Number(log.type) === 1).forEach((log) => {
    const logStart = Number(log.datetime) * 1000; const logEnd = logStart + Math.max(0, Number(log.duration) || 0) * 1000;
    dates.forEach((date) => { const overlap = Math.min(logEnd, date.add(1, "day").valueOf()) - Math.max(logStart, date.valueOf());
      if (overlap > 0) byDate[date.format("YYYY-MM-DD")].down += overlap / 1000; });
    const startKey = dayjs(logStart).format("YYYY-MM-DD"); if (byDate[startKey]) byDate[startKey].times += 1; });
  return byDate; };
const dataProcessing = (data, dates) => { if (!Array.isArray(data)) return [];
  return data.map((monitor) => {
    const rangeValues = String(monitor.custom_uptime_ranges || "").split("-");
    const averageRaw = rangeValues.length > dates.length ? parseFloat(rangeValues[rangeValues.length - 1]) : NaN;
    const byDate = splitDowntime(monitor.logs, dates); let totalDown = 0; let totalTimes = 0;
    const dailyData = dates.map((date, index) => { const key = date.format("YYYY-MM-DD");
      const down = Math.min(86400, byDate[key]?.down || 0); const times = byDate[key]?.times || 0;
      totalDown += down; totalTimes += times;
      const apiUptime = index < rangeValues.length ? parseFloat(rangeValues[index]) : NaN;
      const computed = down > 0 ? Math.max(0, 100 - (down / 86400) * 100) : null; let uptime = null;
      if (Number.isFinite(apiUptime) && computed !== null) uptime = Math.min(apiUptime, computed);
      else if (Number.isFinite(apiUptime)) uptime = apiUptime; else if (computed !== null) uptime = computed;
      return { date: key, uptime: uptime === null ? null : formatNumber(uptime), down: { times, duration: down } }; });
    const valid = dailyData.map((d) => parseFloat(d.uptime)).filter((v) => Number.isFinite(v));
    const average = Number.isFinite(averageRaw) ? formatNumber(averageRaw) : valid.length ? formatNumber(valid.reduce((a, b) => a + b, 0) / valid.length) : null;
    return { id: monitor.id, name: monitor.friendly_name || "未命名站点", url: monitor.url || "", status: monitor.status, average, dailyData: dailyData.reverse(), total: { times: totalTimes, duration: totalDown } }; }); };
const changeSite = (data, status) => { if (!data?.length) { status.changeSiteState("error"); return; }
  const okCount = data.filter((item) => item.status === 2).length;
  status.changeSiteState(okCount === data.length ? "ok" : okCount === 0 ? "error" : "warn"); };
