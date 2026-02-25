import { PieChart, Pie, Cell, Tooltip } from "recharts";

function EmotionChart({ data }) {
  const formatted = Object.keys(data).map((key) => ({
    name: key,
    value: data[key]
  }));

  return (
    <PieChart width={400} height={400}>
      <Pie
        data={formatted}
        dataKey="value"
        outerRadius={150}
        label
      >
        {formatted.map((entry, index) => (
          <Cell key={`cell-${index}`} />
        ))}
      </Pie>
      <Tooltip />
    </PieChart>
  );
}

export default EmotionChart;