    /*
    Manages the core game loop, canvas rendering, background transitions,
    player inputs, and level progression.
    */

import {fetchCutsceneById} from "./api.js"
import { Level } from "./level.js"
import { Player } from "./player.js"
import { Tick } from "./tick.js"

class Game{
    constructor(){
        this.canvas = document.getElementById("game_canvas")
        this.ctx = this.canvas.getContext("2d")
        this.canvas.width = window.innerHeight * 16 / 9 // aspect ratio 16:9
        this.canvas.height = window.innerHeight
        this.tickSystem = new Tick()
        this.backgroundColor = "white"
        this.url = new URL(window.location.href);

        this.background_images = {}

        for (const color of ["white", "black"]){
            const image = new Image()
            image.src = `./contents/images/backgrounds/background_${color}.png`
            this.background_images[color] = image
        }

        this.previous_background_color = null
        this.background_fade = 1

        this.level = new Level(this.url.searchParams.get("level_id"), this.canvas, this.ctx),

        this.players = []
        this.cutscene_playing = true;
    }

    async init(){
        await this.level.init()

        this.players.push(
            new Player(
                this.level.player_1.x,
                this.level.player_1.y,
                {
                    left: "KeyA",
                    right: "KeyD",
                    up: "KeyW",
                    interact: "KeyE",
                    color: "black"
                },
                this.level.player_1.starts_active,
                this.ctx,
                this.canvas,
                this.canvas.width / this.level.width,
                this.canvas.height / this.level.height
            )
        )

        this.players.push(
            new Player(
                this.level.player_2.x,
                this.level.player_2.y,
                {
                    left: "ArrowLeft",
                    right: "ArrowRight",
                    up: "ArrowUp",
                    interact: "Enter",
                    color: "white"
                },
                this.level.player_2.starts_active,
                this.ctx,
                this.canvas,
                this.canvas.width / this.level.width,
                this.canvas.height / this.level.height
            )
        )

        this.backgroundColor = this.level.background_starting_color

        this.tickSystem.onTick(() => {
            this.update()
            this.draw()
        })
    }

    async play_cutscene(current_level_id){
        const id = current_level_id;
        const data = await fetchCutsceneById(id)

        let current = 0;

        const draw_shot = () => {
            const image_path = data.shots[current].image
            const image = new Image()
            image.onload = () => {
                this.ctx.drawImage(image, 0, 0, this.canvas.width, this.canvas.height)
                const x = this.canvas.width / 2;
                const y = this.canvas.height * 0.9
                const font_size = this.canvas.width / 50
                this.ctx.font = `${font_size}px Cinzel`
                this.ctx.textAlign = "center";
                this.ctx.textBaseline = "middle";

                const text_size = this.ctx.measureText(data.shots[current].text)
                const bg_width = text_size.width + 50
                const bg_height = 50 + 50

                this.ctx.fillStyle = "grey"
                this.ctx.beginPath()
                this.ctx.roundRect(x - bg_width / 2, y - bg_height / 2, bg_width, bg_height, 24, 10)
                this.ctx.fill()

                this.ctx.fillStyle = "white"
                this.ctx.beginPath()
                this.ctx.fillText(data.shots[current].text, this.canvas.width / 2, this.canvas.height * 0.9)
            }
            image.src = image_path
        }

        draw_shot()

        document.addEventListener("keydown", async (event) => {
            if (event.key === "Enter") {
                console.log("Prressed")
                current++;

                if (current < data.shots.length) {
                    draw_shot()
                }else{
                    localStorage.setItem(`cutscene_${current_level_id}_played`, true)
                    location.reload()
                }
            }
        });
    }


    async playEndCutscene() {
        this.cutscene_playing = true
        const id = current_level_id;
        const data = await fetchCutsceneById(id)

        let current = 0;

        const draw_shot = () => {
            const image_path = data.shots[current].image
            const image = new Image()
            image.onload = () => {
                this.ctx.drawImage(image, 0, 0, this.canvas.width, this.canvas.height)
                const x = this.canvas.width / 2;
                const y = this.canvas.height * 0.9
                const font_size = this.canvas.width / 50
                this.ctx.font = `${font_size}px Cinzel`
                this.ctx.textAlign = "center";
                this.ctx.textBaseline = "middle";

                const text_size = this.ctx.measureText(data.shots[current].text)
                const bg_width = text_size.width + 50
                const bg_height = 50 + 50

                this.ctx.fillStyle = "grey"
                this.ctx.beginPath()
                this.ctx.roundRect(x - bg_width / 2, y - bg_height / 2, bg_width, bg_height, 24, 10)
                this.ctx.fill()

                this.ctx.fillStyle = "white"
                this.ctx.beginPath()
                this.ctx.fillText(data.shots[current].text, this.canvas.width / 2, this.canvas.height * 0.9)
            }
            image.src = image_path
        }

        draw_shot()

        document.addEventListener("keydown", async (event) => {
            if (event.key === "Enter") {
                console.log("Prressed")
                current++;

                if (current < data.shots.length) {
                    draw_shot()
                }else{
                    localStorage.setItem(`cutscene_${current_level_id}_played`, true)
                    redirectToMenu()
                }
            }
        });

        const redirectToMenu = () => {
            window.location.href = "./index.html"
        }

    }

    draw(){
        const current = this.background_images[this.backgroundColor]

        // smooth fade transitions when the background color changes, maybe could've been in css
        if (this.previous_background_color && this.background_fade < 1){
            const previous = this.background_images[this.previous_background_color]
            const progress = this.background_fade
            const eased = progress * progress * (3 - 2 * progress)

            this.#paintBackground(previous, 1)
            this.#paintBackground(current, eased)

            this.background_fade = Math.min(1, this.background_fade + 0.06)

            if (this.background_fade >= 1){
                this.previous_background_color = null
            }
        }else{
            this.#paintBackground(current, 1)
        }

        this.level.draw(this.tickSystem.currentTick)
        for (const player of this.players){
            player.draw(this.tickSystem.currentTick)
        }
    }

    #paintBackground(image, alpha){
        this.ctx.save()
        this.ctx.globalAlpha = alpha

        if (image && image.complete && image.naturalWidth > 0){
            this.ctx.drawImage(image, 0, 0, this.canvas.width, this.canvas.height)
        }else{
            this.ctx.fillStyle = this.backgroundColor
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
        }

        this.ctx.restore()
    }

    update(){
        for (const player of this.players){
            player.updateMovement(
                this.level.elements,
                this.level.width,
                this.level.height, 
                (door_id, player_color) => this.level.openDoor(door_id, player_color), 
                () => this.toggleGameState(),
                () => this.respawn(),
                () => this.finishLevel()
            )
        }
    }

    respawn(){
        for(const player of this.players){
            player.isActive = false
        }
        location.reload()
    }


    // toggles the active background color between white and black
    toggleGameState(){
        const next = this.backgroundColor === "white" ? "black" : "white"

        this.previous_background_color = this.backgroundColor
        this.background_fade = 0
        this.backgroundColor = next

        for(const player of this.players){
            player.isActive = !player.isActive
        }
    }

    finishLevel(){
        for(const player of this.players){
            player.isActive = false
        }
        this.nextLevel()
    }

    async nextLevel(){
        const current_level_id = parseInt(this.url.searchParams.get("level_id"))
        this.url.searchParams.set("level_id", current_level_id + 1);
        window.location.href = this.url;
    }
}

const game = new Game()

const url = new URL(window.location.href);
const current_level_id = parseInt(url.searchParams.get("level_id"))

// checking browser storage to see if the level's intro cutscene has already been played
if (current_level_id >= 4) {
    game.playEndCutscene()
} else if (!localStorage.getItem(`cutscene_${current_level_id}_played`)) {
    await game.play_cutscene(current_level_id)
} else {
    await game.init()
}
