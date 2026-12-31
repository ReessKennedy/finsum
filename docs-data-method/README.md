# Yearly data comparison methodology

## Purpose

The yearly reports bring different economic and market measures together by calendar year. Expressing changes as percentages makes it easier to compare the direction and relative size of moves in assets with different prices or index levels. For example, a move from 100 to 110 and a move from 1,000 to 1,100 are both increases of 10%.

A common unit makes figures easier to compare, but it does not make the underlying measures equivalent. An equity return, a commodity price change, and a change in a Treasury yield describe different things.

## Calculating an annual percentage change

Where the source provides an end-of-year level or price, calculate the change against the previous year-end level:

```text
Annual percentage change = ((current year-end value / previous year-end value) - 1) × 100
```

For example, a price rising from 100 to 110 produces 10.00; a fall from 100 to 90 produces -10.00. Percentage figures are represented as numbers, so 10 means 10%, not 0.10. A zero or unavailable starting value makes this calculation unsuitable; leave the result missing rather than inventing a percentage.

The reports display values from the JSON as supplied. They **do not** calculate annual returns or convert units. Confirm how each source calculated its figures before interpreting them as percentage changes. The reports do not append a percent sign because the units have not been verified for every metric.

## Alignment and interpretation

- **Time period:** Use the same calendar-year boundaries wherever possible. Markets close on different days, and sources may use different last trading dates or time zones. Document any exceptions.
- **Price versus total return:** A price return excludes distributions such as stock dividends. A total-return index generally assumes distributions are reinvested. Use consistent return types when available, and label differences; mixing them can materially affect comparisons.
- **Currencies and units:** Check whether underlying prices are in US dollars or another currency, and whether currency conversion is included. The DXY measures the dollar against a currency basket; it is not a return on an investment in that basket.
- **Rates and yields:** A Treasury yield is a rate, not an asset return. A change in yield measured in percentage points differs from a percentage change in the yield, and neither is the total return from holding a Treasury bond. Verify what the Treasury column records and identify its unit before comparing it with asset returns.
- **Commodities:** Spot prices, futures prices, and investment returns can differ, including because of contract rolls and costs. Identify the series used rather than assuming they are interchangeable.
- **Digital assets:** Crypto trades continuously, unlike many traditional markets. Confirm the source's year-end timestamp and price convention when comparing periods.
- **Partial years:** A current-year figure may be year-to-date rather than a full calendar-year result. Label it accordingly and avoid treating it as a completed year.
- **Missing observations:** A blank or `null` means data is unavailable; it is not a zero return. Differences in coverage can make comparisons across years or metrics incomplete.

## Report behavior

The table sorts years from newest to oldest, displays missing values as a dash, and marks positive and negative numbers with arrows. The chart displays annual values as bars. Its signed logarithmic spacing helps reveal small and large changes together, but bar lengths are not proportional to the original values in that mode. Choose linear spacing for proportional bar lengths, and choose a shared vertical scale when comparing magnitudes across charts.

Both reports read `yearly-performance/yearly-data.json` when the page loads. Refresh the page after updating the file. New metrics are discovered automatically; their sidebar grouping can be configured in `yearly-performance/groups.js`. The reporting code does not validate the methodology or the meaning of each imported value.

## Source record to maintain

For each metric, record the data provider, exact series or index, unit, price or total-return basis, currency, year-end convention, any transformations, and the date the data was retrieved. Record whether the latest year is complete. This information is not currently embedded in the JSON, so consult the original sources before drawing conclusions.
