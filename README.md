# Karambola Score

<div align="center">
  <img src="public/logo.jpeg" alt="Karambola Score Logo" width="200" height="200" style="border-radius: 20px;">
  <br />
  <br />

  <h3 align="center">Update your game with style.</h3>

  <p align="center">
    A modern, interactive scoreboard application for tracking Karambola games with ease and precision.
    <br />
    Built with React, Vite, and Tailwind CSS.
  </p>
</div>

---

## 🚀 Features

- **Dynamic Player Setup**: Configure matches with a custom number of players.
- **Interactive Scoreboard**: Real-time score tracking with an intuitive interface.
- **Game Timer**: Integrated timer to keep track of match duration, including pause/resume functionality.
- **Warm-up Mode**: Dedicated screen for player warm-up sessions with visual indicators.
- **Responsive Design**: Optimized for various screen sizes, ensuring a seamless experience on tablets and desktops.
- **Modern UI/UX**: Enhanced with smooth animations using Framer Motion and beautiful icons from Lucide React.

## 🛠️ Tech Stack

- **Framework**: [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Utilities**: `clsx`, `tailwind-merge` for efficient class management.

## 📦 Getting Started

Follow these steps to set up the project locally.

### Prerequisites

- Node.js 24 (the version is pinned in `.nvmrc`: run `nvm use`)
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/giuseppeambrosio97/karambola-score.git
   cd karambola-score
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**

   ```bash
   npm run dev
   # or
   yarn dev
   ```

The application will be available at `http://localhost:5173`.

## 🏷️ Versioning

Versions are computed automatically on every push to `main`, from the latest `v*` tag and the
[Conventional Commits](https://www.conventionalcommits.org/) pushed since then:

- `feat!:` or a `BREAKING CHANGE:` footer → major
- `feat:` → minor
- anything else → patch

The workflow writes that version to `package.json`, commits it to `main` as `chore(release): vX.Y.Z`,
tags the commit, then builds, deploys and publishes the GitHub release. Do not bump `package.json` by hand,
and pull `main` after each merge to get the release commit.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
