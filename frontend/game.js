/*
Javascript source file that handles the main game functionality.
Refer to the README for more info.
*/
import {fetchCutsceneById} from "./api.js"
import { Level } from "./level.js"
import { Player } from "./player.js"
import { Tick } from "./tick.js"

class Game{
    constructor(){
        this.canvas = document.getElementById("game_canvas")
        this.ctx = this.canvas.getContext("2d")
        this.canvas.width = window.innerHeight * 16 / 9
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

    draw(){
        const current = this.background_images[this.backgroundColor]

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

        this.level.draw()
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
        
        const id = 1/*sitten kun on cutscenejä: current_level_id + 1*/;
        const data = await fetchCutsceneById(id)
        
        const canvas = document.getElementById("game_canvas");
        canvas.remove();
        const h1 = document.createElement("h1");
        document.body.appendChild(h1);
        let current = 0;

        function showBackground() {
            document.body.style.background = `url('${data.shots[current].image}')`;
        
            h1.textContent = data.shots[current].text;
            
        }

        showBackground();
        
        document.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                current++;

                if (current < data.shots.length) {
                    showBackground();
                } else {
                    this.url.searchParams.set("level_id", current_level_id + 1);
                    window.location.href = this.url;
                }
            }
        });
        
    }
}

const game = new Game()
await game.init()
