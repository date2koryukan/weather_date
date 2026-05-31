// デジタルサイネージ用・天気予報のページ：福島県中通り版
// 2026/6：伊達川東地区協議会
// ディスプレイの縦横比率は、解像度にかかわらず横型16:9に固定
// 気象庁のAPIを使用して、福島県の天気予報を取得し、中通りの週間予報を表示する
// 気象庁APIは地域によって構造が異なるので他都道府県の場合はデータを分析して修正する必要がある

const AREA_CODE = "070000";     // 福島県 全体の地域コード
const API_URL = `https://www.jma.go.jp/bosai/forecast/data/forecast/${AREA_CODE}.json`;

const WEEK_DAYS = ["日", "月", "火", "水", "木", "金", "土"];

// 天気コード・アイコン・文字列対照テーブル
const weatherCodeTable = {
  100: ["100.svg", "500.svg", "晴れ"],
  101: ["101.svg", "501.svg", "晴れ時々曇り"],
  102: ["102.svg", "502.svg", "晴れ一時雨"],
  103: ["102.svg", "502.svg", "晴れ時々雨"],
  104: ["104.svg", "504.svg", "晴れ一時雪"],
  105: ["104.svg", "504.svg", "晴れ時々雪"],
  106: ["102.svg", "502.svg", "晴れ一時雨か雪"],
  107: ["102.svg", "502.svg", "晴れ時々雨か雪"],
  108: ["102.svg", "502.svg", "晴れ一時雨か雷雨"],
  110: ["110.svg", "510.svg", "晴れ後時々曇り"],
  111: ["110.svg", "510.svg", "晴れ後曇り"],
  112: ["112.svg", "512.svg", "晴れ後一時雨"],
  113: ["112.svg", "512.svg", "晴れ後時々雨"],
  114: ["112.svg", "512.svg", "晴れ後雨"],
  115: ["115.svg", "515.svg", "晴れ後一時雪"],
  116: ["115.svg", "515.svg", "晴れ後時々雪"],
  117: ["115.svg", "515.svg", "晴れ後雪"],
  118: ["112.svg", "512.svg", "晴れ後雨か雪"],
  119: ["112.svg", "512.svg", "晴れ後雨か雷雨"],
  120: ["102.svg", "502.svg", "晴れ朝夕一時雨"],
  121: ["102.svg", "502.svg", "晴れ朝の内一時雨"],
  122: ["112.svg", "512.svg", "晴れ夕方一時雨"],
  123: ["100.svg", "500.svg", "晴れ山沿い雷雨"],
  124: ["100.svg", "500.svg", "晴れ山沿い雪"],
  125: ["112.svg", "512.svg", "晴れ午後は雷雨"],
  126: ["112.svg", "512.svg", "晴れ昼頃から雨"],
  127: ["112.svg", "512.svg", "晴れ夕方から雨"],
  128: ["112.svg", "512.svg", "晴れ夜は雨"],
  130: ["100.svg", "500.svg", "朝の内霧後晴れ"],
  131: ["100.svg", "500.svg", "晴れ明け方霧"],
  132: ["101.svg", "501.svg", "晴れ朝夕曇り"],
  140: ["102.svg", "502.svg", "晴れ時々雨と雷"],
  160: ["104.svg", "504.svg", "晴れ一時雪か雨"],
  170: ["104.svg", "504.svg", "晴れ時々雪か雨"],
  181: ["115.svg", "515.svg", "晴れ後雪か雨"],
  200: ["200.svg", "200.svg", "曇り"],
  201: ["201.svg", "601.svg", "曇り時々晴れ"],
  202: ["202.svg", "202.svg", "曇り一時雨"],
  203: ["202.svg", "202.svg", "曇り時々雨"],
  204: ["204.svg", "204.svg", "曇り一時雪"],
  205: ["204.svg", "204.svg", "曇り時々雪"],
  206: ["202.svg", "202.svg", "曇り一時雨か雪"],
  207: ["202.svg", "202.svg", "曇り時々雨か雪"],
  208: ["202.svg", "202.svg", "曇り一時雨か雷雨"],
  209: ["200.svg", "200.svg", "霧"],
  210: ["210.svg", "610.svg", "曇り後時々晴れ"],
  211: ["210.svg", "610.svg", "曇り後晴れ"],
  212: ["212.svg", "212.svg", "曇り後一時雨"],
  213: ["212.svg", "212.svg", "曇り後時々雨"],
  214: ["212.svg", "212.svg", "曇り後雨"],
  215: ["215.svg", "215.svg", "曇り後一時雪"],
  216: ["215.svg", "215.svg", "曇り後時々雪"],
  217: ["215.svg", "215.svg", "曇り後雪"],
  218: ["212.svg", "212.svg", "曇り後雨か雪"],
  219: ["212.svg", "212.svg", "曇り後雨か雷雨"],
  220: ["202.svg", "202.svg", "曇り朝夕一時雨"],
  221: ["202.svg", "202.svg", "曇り朝の内一時雨"],
  222: ["212.svg", "212.svg", "曇り夕方一時雨"],
  223: ["201.svg", "601.svg", "曇り日中時々晴れ"],
  224: ["212.svg", "212.svg", "曇り昼頃から雨"],
  225: ["212.svg", "212.svg", "曇り夕方から雨"],
  226: ["212.svg", "212.svg", "曇り夜は雨"],
  228: ["215.svg", "215.svg", "曇り昼頃から雪"],
  229: ["215.svg", "215.svg", "曇り夕方から雪"],
  230: ["215.svg", "215.svg", "曇り夜は雪"],
  231: ["200.svg", "200.svg", "曇り海岸霧か霧雨"],
  240: ["202.svg", "202.svg", "曇り時々雨と雷"],
  250: ["204.svg", "204.svg", "曇り時々雪と雷"],
  260: ["204.svg", "204.svg", "曇り一時雪か雨"],
  270: ["204.svg", "204.svg", "曇り時々雪か雨"],
  281: ["215.svg", "215.svg", "曇り後雪か雨"],
  300: ["300.svg", "300.svg", "雨"],
  301: ["301.svg", "701.svg", "雨時々晴れ"],
  302: ["302.svg", "302.svg", "雨時々止む"],
  303: ["303.svg", "303.svg", "雨時々雪"],
  304: ["300.svg", "300.svg", "雨か雪"],
  306: ["300.svg", "300.svg", "大雨"],
  308: ["308.svg", "308.svg", "雨で暴風を伴う"],
  309: ["303.svg", "303.svg", "雨一時雪"],
  311: ["311.svg", "711.svg", "雨後晴れ"],
  313: ["313.svg", "313.svg", "雨後曇り"],
  314: ["314.svg", "314.svg", "雨後時々雪"],
  315: ["314.svg", "314.svg", "雨後雪"],
  316: ["311.svg", "711.svg", "雨か雪後晴れ"],
  317: ["313.svg", "313.svg", "雨か雪後曇り"],
  320: ["311.svg", "711.svg", "朝の内雨後晴れ"],
  321: ["313.svg", "313.svg", "朝の内雨後曇り"],
  322: ["303.svg", "303.svg", "雨朝晩一時雪"],
  323: ["311.svg", "711.svg", "雨昼頃から晴れ"],
  324: ["311.svg", "711.svg", "雨夕方から晴れ"],
  325: ["311.svg", "711.svg", "雨夜は晴れ"],
  326: ["314.svg", "314.svg", "雨夕方から雪"],
  327: ["314.svg", "314.svg", "雨夜は雪"],
  328: ["300.svg", "300.svg", "雨一時強く降る"],
  329: ["300.svg", "300.svg", "雨一時みぞれ"],
  340: ["400.svg", "400.svg", "雪か雨"],
  350: ["300.svg", "300.svg", "雨で雷を伴う"],
  361: ["411.svg", "811.svg", "雪か雨後晴れ"],
  371: ["413.svg", "413.svg", "雪か雨後曇り"],
  400: ["400.svg", "400.svg", "雪"],
  401: ["401.svg", "801.svg", "雪時々晴れ"],
  402: ["402.svg", "402.svg", "雪時々止む"],
  403: ["403.svg", "403.svg", "雪時々雨"],
  405: ["400.svg", "400.svg", "大雪"],
  406: ["406.svg", "406.svg", "風雪強い"],
  407: ["406.svg", "406.svg", "暴風雪"],
  409: ["403.svg", "403.svg", "雪一時雨"],
  411: ["411.svg", "811.svg", "雪後晴れ"],
  413: ["413.svg", "413.svg", "雪後曇り"],
  414: ["414.svg", "414.svg", "雪後雨"],
  420: ["411.svg", "811.svg", "朝の内雪後晴れ"],
  421: ["413.svg", "413.svg", "朝の内雪後曇り"],
  422: ["414.svg", "414.svg", "雪昼頃から雨"],
  423: ["414.svg", "414.svg", "雪夕方から雨"],
  425: ["400.svg", "400.svg", "雪一時強く降る"],
  426: ["400.svg", "400.svg", "雪後みぞれ"],
  427: ["400.svg", "400.svg", "雪一時みぞれ"],
  450: ["400.svg", "400.svg", "雪で雷を伴う"],
};

// 日付けの文字列を「月/日(曜日)」の形式に変換して、曜日に応じたクラスを付与する
function formatDate(dateStr) {
    const d = new Date(dateStr);
    const month = d.getMonth() + 1;
    const date = d.getDate();
    const dayNum = d.getDay();
    const dayStr = WEEK_DAYS[dayNum];
    
    let dayClass = "";
    if (dayNum === 6) dayClass = "sat";
    if (dayNum === 0) dayClass = "sun";

    return {
        html: `${month}/${date}<span class="${dayClass}">(${dayStr})</span>`,
        dayNum: dayNum
    };
}

// 起動時に実行。非同期関数内に、APIから天気データを取得し画面表示までの全ての処理を記載
async function fetchWeather() {
    try {
        const response = await fetch(API_URL);  // 気象庁APIで天気データを取得
        if (!response.ok) throw new Error("ネットワークエラーが発生しました");
        const data = await response.json();
            // APIの最上位構造は配列で、[0]がきょう・あしたの予報、[1]があさって以降の週間予報
        const shortTerm = data[0];  // きょう・あしたの予報データ
        const longTerm = data[1];   // あさって以降の週間予報データ
        console.log("気象庁からの生データ:", data); 

        if (!data || !data[0] || !data[1]) {
            throw new Error("気象庁から有効な天気データが取得できませんでした");
        }

        // --- きょう・あしたのデータ取得 ---
        const shortTimeSeries0 = shortTerm?.timeSeries?.[0];
        const shortAreaWeather = shortTimeSeries0?.areas?.[0];

        if (!shortAreaWeather || !shortTimeSeries0?.timeDefines) {
            throw new Error("気象庁から有効な天気データが取得できませんでした");
        }

        const weatherTimes = shortTimeSeries0.timeDefines;

        // --- 1. 変数の初期化（気温用） ---
        let todayMin = "--";
        let todayMax = "--";
        let tomorrowMin = "--";
        let tomorrowMax = "--";

        // --- 2. 気温データの解析 ---
            // オプショナルチェーン演算子(?.)で、気温データが存在しない場合もエラーでなくundefinedを返すようにした
        const shortTimeSeriesTemp = shortTerm?.timeSeries?.find(ts => ts.areas?.[0]?.temps !== undefined);
        const shortAreaTemp = shortTimeSeriesTemp?.areas?.[0];

        if (shortAreaTemp && shortAreaTemp.temps) {
            const temps = shortAreaTemp.temps;
            const tempCount = temps.length;
                // 気象庁のAPIは時間によって気温データの数が変かするため、データ個数で処理を分ける
            if (tempCount === 2) {
                // 17:00以降発表のAPI:今日の気温データがないので明日のみ設定
                tomorrowMin = temps[0] !== undefined ? temps[0] : "--";
                tomorrowMax = temps[1] !== undefined ? temps[1] : "--";
            } 
            else if (tempCount === 3) {
                // 11:00頃発表のAPI:今日の午前の気温データがないので今日の午後と明日のみ設定
                todayMax    = temps[0] !== undefined ? temps[0] : "--";
                tomorrowMin = temps[1] !== undefined ? temps[1] : "--";
                tomorrowMax = temps[2] !== undefined ? temps[2] : "--";
            } 
            else if (tempCount >= 4) {
            // 5:00以降発表のAPI:今日の午前の気温データはダミーが入っているので今日の午後と明日のみ設定
                todayMax    = temps[0] !== undefined ? temps[0] : "--";
                todayMin    =  "--";
                tomorrowMin = temps[2] !== undefined ? temps[2] : "--";
                tomorrowMax = temps[3] !== undefined ? temps[3] : "--";
            }
        }

        // --- 3. 今日（左側カード）の設定と反映 ---
        const todayDateInfo = formatDate(weatherTimes[0]);
        document.getElementById("today-date").innerHTML = todayDateInfo.html;

        const todayCode = shortAreaWeather.weatherCodes?.[0] || "100";
        const todayData = weatherCodeTable[todayCode] || ["100.svg", "500.svg", "不明"];
        
        document.getElementById("today-text").innerText = todayData[2];
        document.getElementById("today-icon").innerHTML = `<img src="https://www.jma.go.jp/bosai/forecast/img/${todayData[0]}" alt="${todayData[2]}">`;

        const todayCard = document.querySelector(".forecast-card:first-child");
        if (todayCard) {
            const minEl = todayCard.querySelector(".temp-min");
            const maxEl = todayCard.querySelector(".temp-max");
            if (minEl) minEl.innerText = `${todayMin}°C`;
            if (maxEl) maxEl.innerText = `${todayMax}°C`;
        }

        // --- 4. 明日（右側カード）の設定と反映 ---
        if (weatherTimes.length > 1) {
            const tomorrowDateInfo = formatDate(weatherTimes[1]);
            document.getElementById("tomorrow-date").innerHTML = tomorrowDateInfo.html;

            const tomorrowCode = shortAreaWeather.weatherCodes?.[1] || "100";
            const tomorrowData = weatherCodeTable[tomorrowCode] || ["100.svg", "500.svg", "不明"];

            document.getElementById("tomorrow-text").innerText = tomorrowData[2];
            document.getElementById("tomorrow-icon").innerHTML = `<img src="https://www.jma.go.jp/bosai/forecast/img/${tomorrowData[0]}" alt="${tomorrowData[2]}">`;
        }
        
        const tomorrowMinEl = document.getElementById("tomorrow-min");
        const tomorrowMaxEl = document.getElementById("tomorrow-max");
        if (tomorrowMinEl && tomorrowMaxEl) {
            tomorrowMinEl.innerText = `${tomorrowMin}°C`;
            tomorrowMaxEl.innerText = `${tomorrowMax}°C`;
        } else {
            const tomorrowCard = document.querySelector(".forecast-card:nth-child(2)");
            if (tomorrowCard) {
                const minEl = tomorrowCard.querySelector(".temp-min");
                const maxEl = tomorrowCard.querySelector(".temp-max");
                if (minEl) minEl.innerText = `${tomorrowMin}°C`;
                if (maxEl) maxEl.innerText = `${tomorrowMax}°C`;
            }
        }

        // ==========================================
        // あさって以降（週間予報）の処理
        // ==========================================
        const longTerm0 = longTerm?.timeSeries?.[0];
        const longAreaWeather = longTerm0?.areas?.[0]; 
        const longTerm1 = longTerm?.timeSeries?.[1];
        const longAreaTemp = longTerm1?.areas?.[0];

        if (!longAreaWeather || !longAreaTemp) {
            console.error("週間予報のデータ構造が一部見つかりません");
            return;
        }

        const weeklyForecastContainer = document.getElementById("weekly-forecast");
        weeklyForecastContainer.innerHTML = ""; 

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);

        longTerm0.timeDefines.forEach((timeStr, index) => {
            const forecastDate = new Date(timeStr);
            if (forecastDate <= tomorrow) return;

            const month = forecastDate.getMonth() + 1;
            const date = forecastDate.getDate();
            const dayNum = forecastDate.getDay();
            const dayLabels = ["日", "月", "火", "水", "木", "金", "土"];
            const dayOfWeek = dayLabels[dayNum];

            // 週間予報の曜日にカラー用クラスを判定して付与
            let dayClass = "";
            if (dayNum === 6) dayClass = "sat";
            if (dayNum === 0) dayClass = "sun";

            const dateText = `${month}/${date}<span class="${dayClass}">(${dayOfWeek})</span>`;

            const minTemp = longAreaTemp.tempsMin?.[index] || "--";
            const maxTemp = longAreaTemp.tempsMax?.[index] || "--";

            const weatherCode = longAreaWeather.weatherCodes?.[index] || "100";
            const weeklyData = weatherCodeTable[weatherCode] || ["100.svg", "500.svg", "不明"];
            
            const iconSrc = `https://www.jma.go.jp/bosai/forecast/img/${weeklyData[0]}`;
            const weatherText = weeklyData[2];

            const weeklyCardHtml = `
                <div class="weekly-card">
                    <div class="weekly-date">${dateText}</div>
                    <img src="${iconSrc}" alt="${weatherText}" class="weekly-icon">
                    <div class="weekly-weather-text">${weatherText}</div>
                    <div class="weekly-temp-container">
                        <span class="weekly-min-temp">${minTemp}°C</span>
                        <span class="weekly-temp-slash">/</span>
                        <span class="weekly-max-temp">${maxTemp}°C</span>
                    </div>
                </div>
            `;
            weeklyForecastContainer.insertAdjacentHTML("beforeend", weeklyCardHtml);
        });
                
    } catch (error) {
        console.error("実際のエラー原因:", error);
    }
}

// 起動時に実行
fetchWeather();
