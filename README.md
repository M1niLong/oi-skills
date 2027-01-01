# OI Skills

个人维护的算法竞赛 Agent Skills 集合，适用于 OI、XCPC 的题解编写、原创命题与题目质量评审。

## Skills

| Skill                                                        | 用途                                       |
| ------------------------------------------------------------ | ------------------------------------------ |
| [plain-oi-editorials](plain-oi-editorials/)                  | 算法讲解、题解写作、证明与复杂度分析       |
| [create-contest-problems](create-contest-problems/)          | 原创命题、解法推导、查重、测试与部分分设计 |
| [cnoi-problem-quality-guidelines](cnoi-problem-quality-guidelines/) | CNOI 题目鉴赏、质量评审与模拟赛筛选        |

## 安装

克隆本仓库：

```bash
git clone https://github.com/M1niLong/oi-skills.git
```

将需要的 Skill 完整目录复制到 Codex 的用户级技能目录：

- Windows: `%USERPROFILE%\.agents\skills\`
- Linux / macOS: `~/.agents/skills/`

每个 Skill 目录必须包含 `SKILL.md`，同时保留附带的脚本与参考资料。

## 使用

在 Codex 中通过 `$技能名称` 显式调用，例如：

- `$plain-oi-editorials` 讲解这道题。
- `$create-contest-problems` 创作一道省选模拟题。
- `$cnoi-problem-quality-guidelines` 评价这道题的质量。

## 声明

本仓库主要用于个人学习、整理与备份。部分 Skill、参考资料及模板可能转载、引用或改编自其他作者的作品，并非全部原创。相关著作权归原作者所有，使用与再分发应遵循原作品的许可协议。