# Under the Roots · Pip’s Burrow

[**Play in your browser · Играть в браузере**](https://overanaesthetic-code.github.io/pips-burrow/)

Snow falls outside the window while Pip types alongside you. Choose a study session, furnish his home or settle in for a quiet break.

<a href="https://overanaesthetic-code.github.io/pips-burrow/"><img src="promo/Pip-BI.jpg" width="480" alt="Pip studies under a desk lamp, soaks in an enamel mug and sleeps in a cookie tin."></a>

## How to play

1. In **Study**, choose a duration and press **Start studying**. You earn acorns for completing a session.
2. Try **Practice** for quilt puzzles, maths and English idioms. Spend your acorns in **Decorate**. Drag a piece and choose **Save position** to move it.
3. Explore **Burrow**, visit **Bedroom** or **Bath**, and choose **Screensaver**. Move the pointer or tap to reveal the controls. Press **Esc** to leave.
4. Choose the gold star to decorate the New Year trees and switch the garlands on or off.

## Как играть

1. В комнате **Study** выберите время и нажмите **Start studying**. За каждое законченное занятие вы получите жёлуди.
2. В **Practice** вас ждут головоломки, математика и английские идиомы. В **Decorate** на жёлуди можно купить мебель. Чтобы переставить предмет, перетащите его и нажмите **Save position**.
3. Осмотрите норку в **Burrow**. Для отдыха откройте спальню (**Bedroom**) или ванную (**Bath**) и включите **Screensaver**. Коснитесь экрана или подвигайте мышкой, чтобы вернуть кнопки. Для выхода нажмите **Esc**.
4. Нажмите на золотую звезду, чтобы нарядить ёлочки или выключить гирлянды.

## Offline play and saves

Download the root [index.html](https://github.com/overanaesthetic-code/pips-burrow/raw/refs/heads/main/index.html) and open it in a browser to play offline. Progress stays in the current browser. The downloaded file and the website have separate saves.

Для игры без интернета скачайте файл **index.html** и откройте его в браузере. Прогресс хранится в браузере. У сайта и скачанного файла отдельные сохранения.

## Build from source

The root `index.html` contains the complete game. The editable files and artwork are in `src/`. With Node.js and npm installed, run these commands from the repository root.

```sh
npm install
npm run build
```

The build uses Sharp to pack the artwork into `index.html`. GitHub Pages serves the root of the main branch. The [promo folder](promo/) includes English and Russian banners and captions.
