import { useState, useEffect, useCallback, useRef } from "react";
import { observer } from "mobx-react-lite";
import { getSiteData } from "@/utils/getSiteData";
import { GlobalScrollbar } from "mac-scrollbar";
import useStores from "@/hooks/useStores";
import Header from "@/components/header";
import SiteStatus from "@/components/siteStatus";
import Footer from "@/components/footer";

const App = observer(() => {
  const { cache, status } = useStores();
  const reqRef = useRef(0);
  const [siteData, setSiteData] = useState(null);
  const apiKey = import.meta.env.VITE_API_KEY;
  const countDays = import.meta.env.VITE_COUNT_DAYS;
  const getSiteStatusData = useCallback(() => {
    const id = ++reqRef.current;
    setSiteData(null);
    getSiteData(apiKey, countDays, cache, status).then((res) => {
      if (id !== reqRef.current) return;
      setSiteData(res);
    });
  }, [apiKey, countDays, cache, status]);
  useEffect(() => {
    getSiteStatusData();
  }, [getSiteStatusData]);
  return (
    <>
      <GlobalScrollbar />
      <Header getSiteData={getSiteStatusData} siteData={siteData} />
      <main id="main">
        <div className="container">
          <div className="all-site">
            <SiteStatus siteData={siteData} days={countDays} status={status} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
});

export default App;
