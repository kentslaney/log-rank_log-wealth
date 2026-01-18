import matplotlib.pyplot as plt
import numpy as np

# Data extracted from Panel A of the provided image
# Rank (Count), Baseline Threshold ($), Average Wealth Baseline ($)
# Note: For strict Rank vs Wealth plots, Threshold is often used as the wealth at that specific rank.
# Average Wealth represents the mean of the group. available data for visual comparison.

data = [
    # (Rank/Count, Threshold, Average Wealth)
    (23866300, 617000, 2193000),      # Top 10%
    (2386600, 3520000, 10774000),     # Top 1%
    (238700, 17200000, 50263000),     # Top 0.1%
    (23800, 77800000, 227687000),     # Top 0.01%
    (2400, 362825000, 1024956000),    # Top 0.001%
]

ranks = np.array([d[0] for d in data])
thresholds = np.array([d[1] for d in data])
avg_wealths = np.array([d[2] for d in data])

# Calculate logarithms (base 10)
log_ranks = np.log10(ranks)
log_thresholds = np.log10(thresholds)
log_avg_wealths = np.log10(avg_wealths)

plt.figure(figsize=(10, 6))

# Plot Rank vs Threshold (The classical Pareto curve often relates Rank to the value at that rank)
plt.plot(log_thresholds, log_ranks, marker='o', linestyle='-', label='Baseline Threshold')

# Top axis labels for reference (optional, but requested "dollars" so we plot against dollars)
plt.title('Log(Rank) vs Log(Dollars)')
plt.ylabel('Log(Rank)')
plt.xlabel('Log(Dollars)')
plt.grid(True, which="both", ls="-", alpha=0.4)
plt.legend()

# Annotate points
for i, txt in enumerate(['Top 10%', 'Top 1%', 'Top 0.1%', 'Top 0.01%', 'Top 0.001%']):
    plt.annotate(txt, (log_thresholds[i], log_ranks[i]), xytext=(5, 5), textcoords='offset points')

output_path = 'log_rank_log_wealth_plot.png'
plt.savefig(output_path)
print(f"Plot saved to {output_path}")
