d3.csv("data_ggsheet - data (1).csv").then(data => {
  data.forEach(d => {
    d["Thành tiền"] = +d["Thành tiền"];
  });

  const color = d3.scaleOrdinal()
    .domain(["BOT", "TMX", "SET", "TTC", "THO"])
    .range(["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"]);

  const tooltip = d3.select("body")
    .append("div")
    .attr("class", "tooltip")
    .style("opacity", 0);

  const margin = {top: 50, right: 300, bottom: 100, left: 300};
  const width = 1500 - margin.left - margin.right;

  // Biểu đồ 1: Doanh số theo mặt hàng
  const height1 = 600 - margin.top - margin.bottom;
  const svg1 = d3.select("#chart1")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height1 + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Gom nhóm dữ liệu theo mặt hàng và nhóm hàng
  const items = d3.rollup(data,
    v => d3.sum(v, d => d["Thành tiền"]),
    d => `[${d["Mã mặt hàng"]}] ${d["Tên mặt hàng"]}`,
    d => `[${d["Mã nhóm hàng"]}] ${d["Tên nhóm hàng"]}`
  );

  let itemsArray = Array.from(items, ([label, value]) => {
    const nhom = Array.from(value.keys())[0];
    return {label, value: Array.from(value.values())[0], nhom};
  });

  itemsArray.sort((a, b) => d3.descending(a.value, b.value));

  const x1 = d3.scaleLinear()
    .domain([0, d3.max(itemsArray, d => d.value)])
    .range([0, width]);

  const y1 = d3.scaleBand()
    .domain(itemsArray.map(d => d.label))
    .range([0, height1])
    .padding(0.2);

  svg1.append("g").call(d3.axisLeft(y1));
  svg1.append("g")
    .attr("transform", `translate(0,${height1})`)
    .call(d3.axisBottom(x1).tickFormat(d => d/1e6 + "M"));

  svg1.selectAll(".bar")
    .data(itemsArray)
    .enter().append("rect")
    .attr("class", "bar")
    .attr("y", d => y1(d.label))
    .attr("height", y1.bandwidth())
    .attr("x", 0)
    .attr("width", d => x1(d.value))
    .attr("fill", d => {
      const ma = d.nhom.match(/\[(.*?)\]/)[1];
      return color(ma);
    })
    .on("mouseover", (event, d) => {
      tooltip.style("opacity", 1)
        .html(`<b>${d.label}</b><br>
         Nhóm hàng: ${d.nhom}<br>
         Doanh số: ${d.value.toLocaleString()} VND`);

    })
    .on("mousemove", (event) => {
      tooltip.style("left", (event.pageX+10)+"px").style("top",(event.pageY-20)+"px");
    })
    .on("mouseout", () => tooltip.style("opacity", 0));

  svg1.selectAll(".label")
    .data(itemsArray)
    .enter().append("text")
    .attr("class", "label")
    .attr("y", d => y1(d.label) + y1.bandwidth()/2 + 3)
    .attr("x", d => x1(d.value) - 2)
    .attr("text-anchor", "end")
    .style("fill", "white")
    .style("font-weight", "bold")
    .style("font-size", "7px")
    .text(d => (d.value/1e6).toFixed(0) + " triệu VND");

  // Biểu đồ 2: Doanh số theo nhóm hàng

  const height2 = 400 - margin.top - margin.bottom;
  const svg2 = d3.select("#chart2")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height2 + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const groups = d3.rollup(data,
    v => d3.sum(v, d => d["Thành tiền"]),
    d => `[${d["Mã nhóm hàng"]}] ${d["Tên nhóm hàng"]}`
  );

  let groupsArray = Array.from(groups, ([label, value]) => {
    const ma = label.match(/\[(.*?)\]/)[1];
    return {label, value, ma};
  });
  groupsArray.sort((a, b) => d3.descending(a.value, b.value));

  const x2 = d3.scaleLinear()
    .domain([0, d3.max(groupsArray, d => d.value)])
    .range([0, width]);

  const y2 = d3.scaleBand()
    .domain(groupsArray.map(d => d.label))
    .range([0, height2])
    .padding(0.2);

  svg2.append("g").call(d3.axisLeft(y2));
  svg2.append("g")
    .attr("transform", `translate(0,${height2})`)
    .call(d3.axisBottom(x2).tickFormat(d => d/1e6 + "M"));

  svg2.selectAll(".bar")
    .data(groupsArray)
    .enter().append("rect")
    .attr("class", "bar")
    .attr("y", d => y2(d.label))
    .attr("height", y2.bandwidth())
    .attr("x", 0)
    .attr("width", d => x2(d.value))
    .attr("fill", d => color(d.ma))
    .on("mouseover", (event, d) => {
      tooltip.style("opacity", 1)
        .html(`<b>Nhóm hàng:</b> ${d.label}<br>
               <b>Doanh số:</b> ${d.value.toLocaleString()} VND`);
    })
    .on("mousemove", (event) => {
      tooltip.style("left", (event.pageX+10)+"px").style("top",(event.pageY-20)+"px");
    })
    .on("mouseout", () => tooltip.style("opacity", 0));

  svg2.selectAll(".label")
    .data(groupsArray)
    .enter().append("text")
    .attr("class", "label")
    .attr("y", d => y2(d.label) + y2.bandwidth()/2 + 5)
    .attr("x", d => x2(d.value) - 10)
    .attr("text-anchor", "end")
    .style("fill", "white")
    .style("font-weight", "bold")
    .style("font-size", "8px")
    .text(d => (d.value/1e6).toFixed(0) + " triệu VND");

  const uniqueGroups = Array.from(
    new Set(data.map(d => `[${d["Mã nhóm hàng"]}] ${d["Tên nhóm hàng"]}`))
  );

  const legend = svg1.append("g")
    .attr("class", "legend")
    .attr("transform", `translate(${width+20},0)`);

  uniqueGroups.forEach((nhom, i) => {
    const ma = nhom.match(/\[(.*?)\]/)[1];

    const g = legend.append("g")
      .attr("transform", `translate(0,${i*20})`);

    g.append("rect")
      .attr("width", 15)
      .attr("height", 15)
      .attr("fill", color(ma));

    g.append("text")
      .attr("x", 20)
      .attr("y", 12)
      .text(nhom);
  });

  // Biểu đồ 3: Doanh số theo tháng

  const monthData = Array.from(
    d3.rollup(data,
      v => d3.sum(v, d => d["Thành tiền"]),
      d => +d["Thời gian tạo đơn"].split("-")[1] 
    ),
    ([month, value]) => ({ 
      month: month, 
      value 
    })
  ).sort((a, b) => a.month - b.month);

  const height3 = 500 - margin.top - margin.bottom;
  const svg3 = d3.select("#chart3")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height3 + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x3 = d3.scaleBand()
    .domain(monthData.map(d => d.month))
    .range([0, width])
    .padding(0.3);

  const y3 = d3.scaleLinear()
    .domain([0, d3.max(monthData, d => d.value)*1.1]) 
    .nice()
    .range([height3, 0]);

  svg3.append("g")
    .attr("transform", `translate(0,${height3})`)
    .call(d3.axisBottom(x3)
      .tickFormat(d => "Tháng " + String(d).padStart(2,"0"))
    );

  svg3.append("g").call(d3.axisLeft(y3).tickFormat(d => d/1e6 + "M"));

  svg3.selectAll(".bar")
    .data(monthData)
    .enter().append("rect")
    .attr("class", "bar")
    .attr("x", d => x3(d.month))
    .attr("y", d => y3(d.value))
    .attr("width", x3.bandwidth())
    .attr("height", d => height3 - y3(d.value))
    .attr("fill", (d,i) => d3.schemeTableau10[i % 10])
    .on("mouseover", (event, d) => {
      tooltip.transition().duration(150).style("opacity", 1);
      tooltip.html(
        `<b>Tháng ${String(d.month).padStart(2,"0")}</b><br>` +
        `Doanh số bán: ${d.value.toLocaleString()} VND`
      )
      .style("left", (event.pageX + 10) + "px")
      .style("top", (event.pageY - 28) + "px");
    })
    .on("mousemove", (event) => {
      tooltip
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => {
      tooltip.transition().duration(150).style("opacity", 0);
    });

  svg3.selectAll(".label")
    .data(monthData)
    .enter().append("text")
    .attr("class", "label")
    .attr("x", d => x3(d.month) + x3.bandwidth()/2 )
    .attr("y", d => y3(d.value) + 15) // nằm ngay trên cột
    .attr("text-anchor", "middle")
    .style("font-size", "7px")
    .style("font-weight", "bold")
    .style("fill", "white")
    .text(d => (d.value/1e6).toFixed(0) + " triệu VND");

  // CHART 4: Doanh số bán TB theo Ngày trong tuần 

  data.forEach(d => {
    if (!(d.NgayTao_Date instanceof Date) || isNaN(d.NgayTao_Date)) {
      const raw = d["Thời gian tạo đơn"];
      d.NgayTao_Date = raw ? new Date(raw) : null;
    }
    d["Thành tiền"] = +d["Thành tiền"] || 0;
  });

  const groupedByWeekday = d3.group(data.filter(d => d.NgayTao_Date), d => d.NgayTao_Date.getDay());

  const order = [1,2,3,4,5,6,0];
  const dayNames = {0:"Chủ Nhật",1:"Thứ Hai",2:"Thứ Ba",3:"Thứ Tư",4:"Thứ Năm",5:"Thứ Sáu",6:"Thứ Bảy"};

  const weekdayData = order.map(wd => {
    const arr = groupedByWeekday.get(wd) || [];
    const total = d3.sum(arr, d => d["Thành tiền"]);
    const distinctDays = new Set(arr.map(d => d.NgayTao_Date.toDateString())).size;
    const avg = distinctDays > 0 ? total / distinctDays : 0;
    return { weekday: wd, label: dayNames[wd], total, distinctDays, value: avg };
  });

  const height4 = 460 - margin.top - margin.bottom;
  const svg4 = d3.select("#chart4")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height4 + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x4 = d3.scaleBand()
    .domain(weekdayData.map(d => d.label))
    .range([0, width])
    .padding(0.28);

  const y4 = d3.scaleLinear()
    .domain([0, d3.max(weekdayData, d => d.value) * 1.12 || 1]) 
    .nice()
    .range([height4, 0]);

  svg4.append("g")
    .attr("transform", `translate(0,${height4})`)
    .call(d3.axisBottom(x4));

  svg4.append("g")
    .call(d3.axisLeft(y4).tickFormat(d => (d/1e6) + "M"));

  const colorsWeek = ["#00b894","#636e72","#d63031","#6c5ce7","#fdcb6e","#e17055","#00a8ff"];

  svg4.selectAll(".bar-weekday")
    .data(weekdayData)
    .enter().append("rect")
    .attr("class", "bar-weekday")
    .attr("x", d => x4(d.label))
    .attr("y", d => y4(d.value))
    .attr("width", x4.bandwidth())
    .attr("height", d => height4 - y4(d.value))
    .attr("fill", (d,i) => colorsWeek[i % colorsWeek.length])
    .on("mouseover", (event, d) => {
      tooltip.style("opacity", 1)
        .html(
  `<strong>${d.label}</strong><br>` +
  `Doanh số bán TB: ${d.value.toLocaleString("vi-VN", { maximumFractionDigits: 0 })} VND<br>`
)

        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 40) + "px");
    })
    .on("mousemove", (event) => {
      tooltip.style("left", (event.pageX + 10) + "px")
            .style("top", (event.pageY - 40) + "px");
    })
    .on("mouseout", () => tooltip.style("opacity", 0));

  svg4.selectAll(".label-weekday")
    .data(weekdayData)
    .enter().append("text")
    .attr("class", "label-weekday")
    .attr("x", d => x4(d.label) + x4.bandwidth()/2)
    .attr("y", d => y4(d.value) + 15)
    .attr("text-anchor", "middle")
    .style("font-size", "10px")
    .style("font-weight", "bold")
    .style("fill", "white")
    .text(d => d.value.toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + " VND");

  // CHART 5: Doanh số bán hàng trung bình theo Ngày trong tháng

  data.forEach(d => {
    d.NgayTao_Date = new Date(d["Thời gian tạo đơn"]);
    d.DayOfMonth = d.NgayTao_Date.getDate(); // trả về 1–31
  });

  const dayOfMonthData = Array.from(
    d3.rollup(
      data,
      v => d3.sum(v, d => d["Thành tiền"]) / new Set(v.map(d => d.NgayTao_Date.toDateString())).size,
      d => d.DayOfMonth
    ),
    ([day, value]) => ({ day, value })
  ).sort((a,b) => a.day - b.day);

  const height5 = 500 - margin.top - margin.bottom;
  const svg5 = d3.select("#chart5")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height5 + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x5 = d3.scaleBand()
    .domain(dayOfMonthData.map(d => d.day))
    .range([0, width])
    .padding(0.3);

  const y5 = d3.scaleLinear()
    .domain([0, d3.max(dayOfMonthData, d => d.value) * 1.1])
    .nice()
    .range([height5, 0]);

  svg5.append("g")
  .attr("transform", `translate(0,${height5})`)
  .call(d3.axisBottom(x5).tickFormat(d => "Ngày " + d))
  .selectAll("text")
    .attr("transform", "rotate(-65)")  
    .style("text-anchor", "end")
    .style("font-size", "10px");

  svg5.append("g")
    .call(d3.axisLeft(y5).tickFormat(d => (d/1e6).toFixed(0) + "M"));

  svg5.selectAll(".bar")
    .data(dayOfMonthData)
    .enter().append("rect")
    .attr("class", "bar")
    .attr("x", d => x5(d.day))
    .attr("y", d => y5(d.value))
    .attr("width", x5.bandwidth())
    .attr("height", d => height5 - y5(d.value))
    .attr("fill", (d,i) => d3.schemeTableau10[i % 10]);

  svg5.selectAll(".label")
    .data(dayOfMonthData)
    .enter().append("text")
    .attr("class", "label")
    .attr("transform", d => {
      const cx = x5(d.day) + x5.bandwidth() / 2;  
      const cy = y5(d.value) + 16;                
      return `translate(${cx},${cy}) rotate(-90)`;
    })
    .attr("text-anchor", "middle")
    .attr("dy", "0.35em")                       
    .style("font-size", "9px")
    .style("font-weight", "700")
    .style("fill", "white")
    .text(d => ( (d.value/1e6).toFixed(1).replace('.', ',') + " tr" ));

  const tooltip5 = d3.select("body").append("div")
    .attr("class", "tooltip")
    .style("opacity", 0);

  svg5.selectAll(".bar")
    .on("mouseover", function(event, d) {
      tooltip5.transition().duration(200).style("opacity", .9);
      tooltip5.html(
        `</strong> Ngày ${d.day}</strong><br>`+
        
        `Doanh số bán TB: ${Math.round(d.value).toLocaleString("vi-VN")} VND`
      )
      .style("left", (event.pageX + 10) + "px")
      .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", function() {
      tooltip5.transition().duration(500).style("opacity", 0);
    });

// CHART 6: Doanh số bán hàng trung bình theo Khung giờ

const parseTime = d3.timeParse("%Y-%m-%d %H:%M:%S");
data.forEach(d => {
  d.date = parseTime(d["Thời gian tạo đơn"]);
  d.value = +d["Thành tiền"];
});

const nested = d3.group(data, d => d.date.getHours());

const hourData = Array.from(nested, ([hour, values]) => {
  const sumRevenue = d3.sum(values, v => v.value);
  const distinctDays = new Set(values.map(v => v.date.toDateString())).size;
  return {
    hour: hour,
    label: (hour < 10 ? "0" + hour : hour) + ":00-" + (hour < 10 ? "0" + hour : hour) + ":59",
    avg: distinctDays > 0 ? sumRevenue / distinctDays : 0
  };
});

const margin6 = {top: 50, right: 300, bottom: 100, left: 300};
      width6 = 1500 - margin.left - margin.right;
      height6 = 600 - margin.top - margin.bottom;

const svg6 = d3.select("#chart6")
  .append("svg")
  .attr("width", width6 + margin6.left + margin6.right)
  .attr("height", height6 + margin6.top + margin6.bottom)
  .append("g")
  .attr("transform", `translate(${margin6.left},${margin6.top})`);

const x6 = d3.scaleBand()
  .domain(hourData.map(d => d.label))
  .range([0, width6])
  .padding(0.28);

svg6.append("g")
  .attr("transform", `translate(0,${height6})`)
  .call(d3.axisBottom(x6))
  .selectAll("text")
    .attr("transform", "rotate(-45)")
    .style("text-anchor", "end");

const y6 = d3.scaleLinear()
  .domain([0, d3.max(hourData, d => d.avg)]).nice()
  .range([height6, 0]);

svg6.append("g")
  .call(d3.axisLeft(y6).tickFormat(d => (d/1e6).toFixed(1) + "M"));

  const tooltip6 = d3.select("body").append("div")
    .attr("class", "tooltip")
    .style("opacity", 0);

const color6 = d3.scaleOrdinal(d3.schemeTableau10);

svg6.selectAll(".bar")
  .data(hourData)
  .enter().append("rect")
  .attr("class", "bar")
  .attr("x", d => x6(d.label))
  .attr("y", d => y6(d.avg))
  .attr("width", x6.bandwidth())
  .attr("height", d => height6 - y6(d.avg))
  .attr("fill", d => color6(d.hour))
  .on("mouseover", function(event, d) {
      tooltip6.transition().duration(200).style("opacity", .9);
      tooltip6.html(
        `<strong>${d.label}</strong><br>Doanh số bán TB: ${d.avg.toLocaleString("vi-VN", {minimumFractionDigits: 2, maximumFractionDigits: 2})} VND`
      )
      .style("left", (event.pageX + 10) + "px")
      .style("top", (event.pageY - 28) + "px");
  })
  .on("mouseout", function() {
      tooltip6.transition().duration(500).style("opacity", 0);;
  });

function formatShort(value) {
  if (value >= 1e6) return (value / 1e6).toFixed(1) + "M";
  if (value >= 1e3) return (value / 1e3).toFixed(1) + "K";
  return value.toFixed(0);
}

svg6.selectAll(".label")
  .data(hourData)
  .enter().append("text")
  .attr("class", "label")
  .attr("x", d => x6(d.label) + x6.bandwidth()/2)
  .attr("y", d => y6(d.avg) - 5)
  .attr("text-anchor", "middle")
  .style("fill", "black")
  .text(d => formatShort(d.avg));


// Chart 7 
const allOrders7 = new Set(data.map(d => d["Mã đơn hàng"]));
const totalDistinctOrders7 = allOrders7.size;

const ordersByGroup7 = d3.rollup(
  data,
  v => new Set(v.map(d => d["Mã đơn hàng"])).size,  
  d => `[${d["Mã nhóm hàng"]}] ${d["Tên nhóm hàng"]}`
);

let probData7 = Array.from(ordersByGroup7, ([label, count]) => {
  const ma = label.match(/\[(.*?)\]/)[1]; 
  return {
    label,
    ma,
    probability: count / totalDistinctOrders7
  };
});

probData7.sort((a, b) => d3.descending(a.probability, b.probability));

const margin7 = {top: 50, right: 300, bottom: 100, left: 300};
const width7 = 1500 - margin7.left - margin7.right;
const height7 = 600 - margin7.top - margin7.bottom;

const svg7 = d3.select("#chart7")
  .append("svg")
  .attr("width", width7 + margin7.left + margin7.right)
  .attr("height", height7 + margin7.top + margin7.bottom)
  .append("g")
  .attr("transform", `translate(${margin7.left},${margin7.top})`);


const x7 = d3.scaleLinear()
  .domain([0, 0.5])  
  .range([0, width7]);

const y7 = d3.scaleBand()
  .domain(probData7.map(d => d.label))
  .range([0, height7])
  .padding(0.2);

svg7.append("g").call(d3.axisLeft(y7));
svg7.append("g")
  .attr("transform", `translate(0,${height7})`)
  .call(d3.axisBottom(x7).tickFormat(d3.format(".0%")).ticks(10));  

const color7 = d3.scaleOrdinal()
  .domain(["BOT", "TMX", "SET", "TTC", "THO"])
  .range(["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"]);

const tooltip7 = d3.select("body").append("div")
  .attr("class", "tooltip")
  .style("opacity", 0);

svg7.selectAll(".bar")
  .data(probData7)
  .enter().append("rect")
  .attr("class", "bar")
  .attr("y", d => y7(d.label))
  .attr("height", y7.bandwidth())
  .attr("x", 0)
  .attr("width", d => x7(d.probability))
  .attr("fill", d => color7(d.ma)) 
  .on("mouseover", (event, d) => {
    tooltip7.style("opacity", 1)
      .html(`<b>Nhóm hàng:</b> ${d.label}<br>
             <b>Xác suất bán:</b> ${d3.format(".2%")(d.probability)}`);
  })
  .on("mousemove", (event) => {
    tooltip7.style("left", (event.pageX+10)+"px")
            .style("top",(event.pageY-20)+"px");
  })
  .on("mouseout", () => tooltip7.style("opacity", 0));

svg7.selectAll(".label")
  .data(probData7)
  .enter().append("text")
  .attr("class", "label")
  .attr("y", d => y7(d.label) + y7.bandwidth()/2 + 5)
  .attr("x", d => x7(d.probability) - 10)
  .attr("text-anchor", "end")
  .style("fill", "white")
  .style("font-weight", "bold")
  .style("font-size", "10px")
  .text(d => d3.format(".1%")(d.probability));


//CHART 8: XÁC SUẤT BÁN HÀNG CỦA NHÓM HÀNG THEO THÁNG

data.forEach(d => {
    d.date = new Date(d["Thời gian tạo đơn"]); 
    d.month8 = d.date.getMonth() + 1; 
});

const ordersByMonth8 = d3.rollups(
    data,
    v => new Set(v.map(d => d["Mã đơn hàng"])).size,
    d => d.month8
);
const totalOrdersByMonth8 = new Map(ordersByMonth8);

const groupMonthOrders8 = d3.rollups(
    data,
    v => new Set(v.map(d => d["Mã đơn hàng"])).size,
    d => `[${d["Mã nhóm hàng"]}] ${d["Tên nhóm hàng"]}`,
    d => d.month8
);

let finalData8 = [];
groupMonthOrders8.forEach(([nhom, arr]) => {
    arr.forEach(([thang, count]) => {
        const total = totalOrdersByMonth8.get(thang) || 1;
        finalData8.push({
            nhom8: nhom,
            month8: thang,
            prob8: count / total
        });
    });
});

const tooltip8 = d3.select("body")
  .append("div")
  .attr("class", "tooltip8")
  .style("position", "absolute")
  .style("pointer-events", "none")
  .style("background", "white")
  .style("border", "1px solid #ccc")
  .style("padding", "8px 10px")
  .style("border-radius", "6px")
  .style("font-size", "13px")
  .style("color", "#333")
  .style("box-shadow", "0 2px 6px rgba(0,0,0,0.2)")
  .style("opacity", 0);

const margin8 = { top: 50, right: 300, bottom: 100, left: 300 },
      width8 = 1500 - margin8.left - margin8.right,
      height8 = 600 - margin8.top - margin8.bottom;

const svg8 = d3.select("#chart8")
  .append("svg")
  .attr("width", width8 + margin8.left + margin8.right)
  .attr("height", height8 + margin8.top + margin8.bottom)
  .append("g")
  .attr("transform", `translate(${margin8.left},${margin8.top})`);

const x8 = d3.scalePoint()
  .domain(d3.range(1, 13))
  .range([0, width8])
  .padding(0.5);

svg8.append("g")
  .attr("transform", `translate(0,${height8})`)
  .call(d3.axisBottom(x8).tickFormat(d => "Tháng " + d));

const y8 = d3.scaleLinear()
  .domain([0, 0.7])
  .range([height8, 0]);

svg8.append("g")
  .call(d3.axisLeft(y8).tickFormat(d3.format(".0%")));

const color8 = d3.scaleOrdinal(d3.schemeCategory10)
  .domain([...new Set(finalData8.map(d => d.nhom8))]);

const grouped8 = d3.groups(finalData8, d => d.nhom8);

const line8 = d3.line()
  .x(d => x8(d.month8))
  .y(d => y8(d.prob8));

grouped8.forEach(([nhom, values]) => {
  values.sort((a, b) => a.month8 - b.month8);

  svg8.append("path")
    .datum(values)
    .attr("fill", "none")
    .attr("stroke", color8(nhom))
    .attr("stroke-width", 2)
    .attr("d", line8);

  svg8.selectAll(".dot8-" + nhom)
    .data(values)
    .enter()
    .append("circle")
    .attr("cx", d => x8(d.month8))
    .attr("cy", d => y8(d.prob8))
    .attr("r", 4)
    .attr("fill", color8(nhom))
    .on("mouseover", (event, d) => {

        const monthData = finalData8.filter(x => x.month8 === d.month8);

        monthData.sort((a, b) => b.prob8 - a.prob8);

        let html = `<strong>Tháng ${d.month8.toString().padStart(2, "0")}</strong><br>`;
        html += `<table>`;
        monthData.forEach(m => {
          html += `
            <tr>
              <td><span style="display:inline-block;width:10px;height:10px;background:${color8(m.nhom8)};border-radius:50%;margin-right:6px;"></span></td>
              <td>${m.nhom8}</td>
              <td style="padding-left:10px;"><strong>${d3.format(".0%")(m.prob8)}</strong></td>
            </tr>`;
        });
        html += `</table>`;

        tooltip8.html(html)
          .style("opacity", 1)
          .style("left", (event.pageX + 15) + "px")
          .style("top", (event.pageY - 28) + "px");
    })
    .on("mousemove", (event) => {
        tooltip8
          .style("left", (event.pageX + 15) + "px")
          .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => {
        tooltip8.style("opacity", 0);
    });
});

const legend8 = svg8.selectAll(".legend8")
  .data(color8.domain())
  .enter().append("g")
  .attr("class", "legend8")
  .attr("transform", (d, i) => `translate(${width8 + 20},${i * 20})`);

legend8.append("circle")
  .attr("r", 6)
  .style("fill", color8);

legend8.append("text")
  .attr("x", 12)
  .attr("y", 5)
  .text(d => d);

// CHART 9: XÁC SUẤT BÁN HÀNG CỦA MẶT HÀNG THEO NHÓM HÀNG 

data.forEach(d => {
  d.MaDonHang = d["Mã đơn hàng"];
  d.MaMatHang = d["Mã mặt hàng"];
  d.NhomHangLabel = `[${d["Mã nhóm hàng"]}] ${d["Tên nhóm hàng"]}`;
  d.ItemLabel = `[${d["Mã mặt hàng"]}] ${d["Tên mặt hàng"]}`;
});

const groupItemOrders9 = d3.rollups(
  data,
  v => new Set(v.map(d => d.MaDonHang)).size,
  d => d.NhomHangLabel,
  d => d.ItemLabel
);

const groupTotalOrders9 = d3.rollups(
  data,
  v => new Set(v.map(d => d.MaDonHang)).size,
  d => d.NhomHangLabel
);

const totalByGroup9 = new Map(groupTotalOrders9);

let finalData9 = [];
groupItemOrders9.forEach(([nhomLabel, items]) => {
  const total = totalByGroup9.get(nhomLabel) || 0;
  items.forEach(([itemLabel, count]) => {
    finalData9.push({
      nhom9: nhomLabel,
      item9: itemLabel,
      count9: count,
      total9: total,
      prob9: total ? count / total : 0
    });
  });
});

const group9 = d3.groups(finalData9, d => d.nhom9);

const margin9 = { top: 36, right: 100, bottom: 36, left: 200 };
const svgW9 = 500, svgH9 = 260;
const width9 = svgW9 - margin9.left - margin9.right;
const height9 = svgH9 - margin9.top - margin9.bottom;

d3.select("#dashboard1")
  .style("display", "grid")
  .style("grid-template-columns", "repeat(3, 1fr)") 
  .style("gap", "24px");

const color9 = d3.scaleOrdinal(d3.schemeTableau10);

const tooltip9 = d3.select("body").append("div")
  .attr("class", "tooltip9")
  .style("position", "absolute")
  .style("visibility", "hidden")
  .style("background", "#f9f9f9")
  .style("padding", "5px 10px")
  .style("border-radius", "5px")
  .style("border", "1px solid #ccc");

group9.forEach(([nhomLabel, values]) => {
  values.sort((a, b) => d3.descending(a.prob9, b.prob9));

  const svg9 = d3.select("#dashboard1")
    .append("div")
    .attr("class", "bar-chart-9")   
    .append("svg")
    .attr("width", svgW9)
    .attr("height", svgH9);

  const g9 = svg9.append("g")
    .attr("transform", `translate(${margin9.left},${margin9.top})`);

  const x9 = d3.scaleLinear()
    .domain([0, d3.max(values, d => d.prob9)])
    .range([0, width9]);

  const y9 = d3.scaleBand()
    .domain(values.map(d => d.item9))
    .range([0, height9])
    .padding(0.2);

  g9.append("g")
    .attr("transform", `translate(0,${height9})`)
    .call(d3.axisBottom(x9).tickFormat(d3.format(".0%")).ticks(5));

  g9.append("g")
    .call(d3.axisLeft(y9));

  g9.selectAll(".bar9")
    .data(values)
    .enter()
    .append("rect")
    .attr("class", "bar9")
    .attr("x", 0)
    .attr("y", d => y9(d.item9))
    .attr("width", d => x9(d.prob9))
    .attr("height", y9.bandwidth())
    .attr("fill", d => color9(d.item9))
    .on("mouseover", (event, d) => {
      tooltip9.style("visibility", "visible")
        .html(`<b>${d.item9}</b><br/>Xác suất: ${d3.format(".1%")(d.prob9)}`);
    })
    .on("mousemove", (event) => {
      tooltip9.style("top", (event.pageY - 30) + "px")
        .style("left", (event.pageX + 10) + "px");
    })
    .on("mouseout", () => tooltip9.style("visibility", "hidden"));

  g9.selectAll(".label9")
    .data(values)
    .enter()
    .append("text")
    .attr("x", d => x9(d.prob9) + 5)
    .attr("y", d => y9(d.item9) + y9.bandwidth() / 2 + 4)
    .text(d => d3.format(".1%")(d.prob9))
    .style("fill", "#333");

  // title group
  svg9.append("text")
    .attr("x", svgW9 / 2)
    .attr("y", 20)
    .attr("text-anchor", "middle")
    .style("font-weight", "bold")
    .style("font-size", "16px")
    .style("fill", "#008080")
    .text(nhomLabel);
});

// CHART 10: Xác suất bán hàng theo Nhóm hàng (theo tháng)

const parseTime10 = d3.timeParse("%Y-%m-%d %H:%M:%S");

data.forEach(d => {
  const rawDate = d["Thời gian tạo đơn"];
  let dt = parseTime10(rawDate);
  if (!dt || isNaN(dt)) {
    dt = rawDate ? new Date(rawDate) : null;
  }
  d.date10 = (dt && !isNaN(dt)) ? dt : null;
  d.thang10 = d.date10 ? d.date10.getMonth() + 1 : null; // 1..12

  d.MaDonHang10 = d["Mã đơn hàng"] ? String(d["Mã đơn hàng"]).trim() : null;
  d.MaMatHang10 = d["Mã mặt hàng"] ? String(d["Mã mặt hàng"]).trim() : null;
  d.TenMatHang10 = d["Tên mặt hàng"] ? String(d["Tên mặt hàng"]).trim() : d.MaMatHang10;
  d.MaNhomHang10 = d["Mã nhóm hàng"] ? String(d["Mã nhóm hàng"]).trim() : null;
  d.TenNhomHang10 = d["Tên nhóm hàng"] ? String(d["Tên nhóm hàng"]).trim() : (d.MaNhomHang10 || "Unknown");
  d.NhomHangLabel10 = d.MaNhomHang10 ? `[${d.MaNhomHang10}] ${d.TenNhomHang10}` : d.TenNhomHang10;
});

const rowsFiltered10 = data.filter(d => d.thang10 && d.MaDonHang10 && d.NhomHangLabel10);
const groups10 = d3.groups(rowsFiltered10, d => d.NhomHangLabel10);

console.log("Chart10 - số nhóm:", groups10.length);
console.log("Chart10 - dữ liệu:", groups10);

const container10 = d3.select("#dashboard2")
  .style("display", "grid")
  .style("grid-template-columns", "repeat(3, 1fr)")
  .style("gap", "24px");

const color10 = d3.scaleOrdinal(d3.schemeTableau10);

groups10.forEach(([nhomLabel10, rows10], gi) => {
  const totalOrders10 = d3.rollup(
    rows10,
    v => new Set(v.map(d => d.MaDonHang10)).size,
    d => d.thang10
  );

  const itemOrdersNested10 = d3.rollups(
    rows10,
    v => new Set(v.map(d => d.MaDonHang10)).size,
    d => d.thang10,
    d => d.MaMatHang10,
    d => d.TenMatHang10
  );

  const itemsMap10 = new Map();
  itemOrdersNested10.forEach(([month10, itemsArr]) => {
    itemsArr.forEach(([itemId10, namesArr]) => {
      namesArr.forEach(([itemName10, count10]) => {
        if (!itemsMap10.has(itemId10)) {
          itemsMap10.set(itemId10, { name10: itemName10, byMonth10: new Map() });
        }
        itemsMap10.get(itemId10).byMonth10.set(month10, count10);
      });
    });
  });

  const series10 = Array.from(itemsMap10.entries()).map(([itemId10, info]) => {
    const values10 = d3.range(1, 13).map(m => {
      const cnt10 = info.byMonth10.get(m) || 0;
      const tot10 = totalOrders10.get(m) || 0;
      const prob10 = tot10 ? (cnt10 / tot10) : 0;
      return { month10: m, cnt10, tot10, prob10, itemId10, name10: info.name10 };
    });
    return { itemId10, name10: info.name10, values10 };
  });

  const margin10 = { top: 36, right: 110, bottom: 36, left: 150 };
  const svgW10 = 500, svgH10 = 260;
  const drawW10 = svgW10 - margin10.left - margin10.right;
  const drawH10 = svgH10 - margin10.top - margin10.bottom;

  const wrapper10 = container10.append("div").style("padding", "6px 6px");
  const svg10 = wrapper10.append("svg")
    .attr("width", svgW10)
    .attr("height", svgH10);

  const g10 = svg10.append("g").attr("transform", `translate(${margin10.left},${margin10.top})`);

  const x10 = d3.scaleLinear().domain([1, 12]).range([0, drawW10]);
  const yMax10 = d3.max(series10, s => d3.max(s.values10, v => v.prob10)) || 0.05;
  const y10 = d3.scaleLinear().domain([0, yMax10 * 1.05]).nice().range([drawH10, 0]);

  g10.append("g")
    .attr("transform", `translate(0,${drawH10})`)
    .call(d3.axisBottom(x10).ticks(12).tickFormat(d => "T" + String(d).padStart(2, "0")))
    .selectAll("text").style("font-size", "10px");

  g10.append("g")
    .call(d3.axisLeft(y10).ticks(6).tickFormat(d3.format(".0%")))
    .selectAll("text")
    .style("font-size", "10px");

  const tooltip10 = d3.select("body")
    .append("div")
    .attr("class", "tooltip10")
    .style("position", "absolute")
    .style("pointer-events", "none")
    .style("background", "white")
    .style("border", "1px solid #ccc")
    .style("padding", "8px 10px")
    .style("border-radius", "6px")
    .style("font-size", "13px")
    .style("color", "#333")
    .style("box-shadow", "0 2px 6px rgba(0,0,0,0.2)")
    .style("opacity", 0);

  const line10 = d3.line()
    .x(d => x10(d.month10))
    .y(d => y10(d.prob10))
    .defined(d => d.prob10 != null);

  series10.forEach(s => {
    g10.append("path")
      .datum(s.values10)
      .attr("fill", "none")
      .attr("stroke", color10(s.itemId10))
      .attr("stroke-width", 1.5)
      .attr("d", line10);

    g10.selectAll(null)
      .data(s.values10)
      .enter().append("circle")
      .attr("cx", d => x10(d.month10))
      .attr("cy", d => y10(d.prob10))
      .attr("r", 3)
      .attr("fill", color10(s.itemId10))
      .on("mouseover", (event, d) => {
    
        const monthData = series10.flatMap(s => s.values10).filter(x => x.month10 === d.month10);

        monthData.sort((a, b) => b.prob10 - a.prob10);

        let html = `<strong>Tháng ${String(d.month10).padStart(2,"0")}</strong><br><table>`;
        monthData.forEach(m => {
          html += `
            <tr>
              <td><span style="display:inline-block;width:10px;height:10px;background:${color10(m.itemId10)};border-radius:50%;margin-right:6px;"></span></td>
              <td>[${m.itemId10}] ${m.name10}</td>
              <td style="padding-left:10px;"><strong>${d3.format(".1%")(m.prob10)}</strong></td>
            </tr>`;
        });
        html += `</table>`;

        tooltip10.html(html)
          .style("opacity", 1)
          .style("left", (event.pageX + 15) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mousemove", (event) => {
        tooltip10
          .style("left", (event.pageX + 15) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", () => tooltip10.style("opacity", 0));
  });


  svg10.append("text")
    .attr("x", svgW10 / 2)
    .attr("y", 16)
    .attr("text-anchor", "middle")
    .style("font-weight", "700")
    .style("fill", "#008080")
    .text(nhomLabel10);
});



// CHART 11: Phân phối lượt mua 

const cleaned11 = data
  .map(r => ({
    customer: r["Mã khách hàng"] ? String(r["Mã khách hàng"]).trim() : null,
    order: r["Mã đơn hàng"] ? String(r["Mã đơn hàng"]).trim() : null
  }))
  .filter(d => d.customer && d.order);

const custToOrders11 = d3.rollup(
  cleaned11,
  rows => new Set(rows.map(r => r.order)).size,
  d => d.customer
);
const countsArray11 = Array.from(custToOrders11.values());

const distMap11 = d3.rollup(
  countsArray11,
  v => v.length,
  d => d
);

const distArray11 = Array.from(distMap11, ([bin, count]) => ({
  bin: bin,
  count: count
})).sort((a, b) => a.bin - b.bin);

console.log("Phân phối lượt mua:", distArray11);

const margin11 = {top: 50, right: 300, bottom: 100, left: 300},
      width11 = 1500 - margin11.left - margin11.right,
      height11 = 600 - margin11.top - margin11.bottom;

const svg11 = d3.select("#chart11")
  .append("svg")
  .attr("width", width11 + margin11.left + margin11.right)
  .attr("height", height11 + margin11.top + margin11.bottom)
  .append("g")
  .attr("transform", `translate(${margin11.left},${margin11.top})`);

const x11 = d3.scaleBand()
  .domain(distArray11.map(d => d.bin))
  .range([0, width11])
  .padding(0.2);

svg11.append("g")
  .attr("transform", `translate(0,${height11})`)
  .call(d3.axisBottom(x11));

const y11 = d3.scaleLinear()
  .domain([0, d3.max(distArray11, d => d.count)]).nice()
  .range([height11, 0]);

svg11.append("g")
  .call(d3.axisLeft(y11).tickFormat(d => {
    if (d >= 1000) return (d / 1000).toFixed(1) + "K";
    return d;
  }));

const tooltip11 = d3.select("body").append("div")
  .attr("class", "tooltip")
  .style("opacity", 0);

svg11.selectAll(".bar")
  .data(distArray11)
  .enter().append("rect")
    .attr("class", "bar")
    .attr("x", d => x11(d.bin))
    .attr("y", d => y11(d.count))
    .attr("width", x11.bandwidth())
    .attr("height", d => height11 - y11(d.count))
    .attr("fill", "steelblue")
    .on("mouseover", function(event, d) {
      tooltip11.transition().duration(200).style("opacity", .9);
      tooltip11.html(
        `<strong>Số lần mua: ${d.bin}</strong><br>Số KH: ${d.count.toLocaleString("vi-VN")}`
      )
      .style("left", (event.pageX + 10) + "px")
      .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", function() {
      tooltip11.transition().duration(500).style("opacity", 0);
    });

svg11.append("text")
  .attr("x", width11 / 2)
  .attr("y", height11 + 45)
  .attr("text-anchor", "middle")
  .style("font-size", "12px")
  .text("Số lần mua");

svg11.append("text")
  .attr("transform", "rotate(-90)")
  .attr("x", -height11 / 2)
  .attr("y", -60)
  .attr("text-anchor", "middle")
  .style("font-size", "12px")
  .text("Số khách hàng");

// CHART 12: Phân phối Mức chi trả của Khách hàng (có tooltip)

const spendingByCustomer12 = d3.rollup(
  data,
  v => d3.sum(v, d => +d["Thành tiền"]),
  d => d["Mã khách hàng"]
);

const spendingArray12 = Array.from(spendingByCustomer12, ([makh, total]) => ({ makh, total }));

const step12 = 50000;
const histogram12 = d3.histogram()
  .value(d => d.total)
  .domain([0, d3.max(spendingArray12, d => d.total)])
  .thresholds(d3.range(0, d3.max(spendingArray12, d => d.total) + step12, step12));

const bins12 = histogram12(spendingArray12);

const margin12 = { top: 50, right: 300, bottom: 100, left: 300 },
      width12 = 1500 - margin12.left - margin12.right,
      height12 = 600 - margin12.top - margin12.bottom;

const svg12 = d3.select("#chart12")
  .append("svg")
  .attr("width", width12 + margin12.left + margin12.right)
  .attr("height", height12 + margin12.top + margin12.bottom)
  .append("g")
  .attr("transform", `translate(${margin12.left},${margin12.top})`);

const tooltip12 = d3.select("body").append("div")
  .style("position", "absolute")
  .style("padding", "8px 12px")
  .style("background", "white")
  .style("border", "1px solid #ccc")
  .style("border-radius", "6px")
  .style("box-shadow", "0px 2px 6px rgba(0,0,0,0.2)")
  .style("pointer-events", "none")
  .style("opacity", 0);

const x12 = d3.scaleLinear()
  .domain([0, d3.max(spendingArray12, d => d.total)])
  .range([0, width12]);

const y12 = d3.scaleLinear()
  .domain([0, d3.max(bins12, d => d.length)])
  .nice()
  .range([height12, 0]);

svg12.selectAll("rect")
  .data(bins12)
  .enter().append("rect")
  .attr("x", d => x12(d.x0))
  .attr("y", d => y12(d.length))
  .attr("width", d => Math.max(0, x12(d.x1) - x12(d.x0) - 1))
  .attr("height", d => height12 - y12(d.length))
  .attr("fill", "teal")
  .on("mouseover", function (event, d) {
      d3.select(this).attr("fill", "#1f9fb3");
      tooltip12.transition().duration(200).style("opacity", 1);

      tooltip12.html(`
        <strong>Mức chi tiêu:</strong> Từ ${d3.format(",")(d.x0)} đến ${d3.format(",")(d.x1)}<br/>
        <strong>Số lượng KH:</strong> ${d.length}
      `)
      .style("left", (event.pageX + 15) + "px")
      .style("top", (event.pageY - 28) + "px");
  })
  .on("mousemove", function (event) {
      tooltip12.style("left", (event.pageX + 15) + "px")
               .style("top", (event.pageY - 28) + "px");
  })
  .on("mouseout", function () {
      d3.select(this).attr("fill", "teal");
      tooltip12.transition().duration(200).style("opacity", 0);
  });

svg12.append("g")
  .attr("transform", `translate(0,${height12})`)
  .call(d3.axisBottom(x12).ticks(10).tickFormat(d => {
    if (d >= 1_000_000) return (d / 1_000_000) + "M";
    if (d >= 1000) return (d / 1000) + "K";
    return d;
  }));

svg12.append("g")
  .call(d3.axisLeft(y12).ticks(10).tickFormat(d => d >= 1000 ? (d/1000)+"K" : d));

  });

