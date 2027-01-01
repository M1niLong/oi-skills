观察到样例输出都接近 $\binom{n}{2}$，猜测答案为 $\binom{n}{2}$ 减去算多的部分。

具体地，我们可以观察到一些不变量：

- 当 $k$ 为奇数时，每个点的度数奇偶性不变；

- 当 $\binom{k}{2}$ 为偶数时，边数奇偶性不变；

据此，我们可以分类讨论：

- 当 $k$ 为偶数时，$ans\leftarrow \binom{n}{2}$。如果边数奇偶性不对，$ans\leftarrow ans - 1$；

- 当 $k$ 为奇数时，$ans\leftarrow \binom{n}{2} - \frac{cnt}{2}$，其中 $cnt$ 为度数和 $n-1$ 奇偶不同的点数。如果边数奇偶性不对，图如果不是完全图，$ans\leftarrow ans - 1$，否则 $ans\leftarrow ans - 3$。

至此获得第一问的 $25$ 分。
