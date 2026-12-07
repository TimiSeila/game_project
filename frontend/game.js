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
        this.ctx.fillStyle = this.backgroundColor
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
        this.level.draw()
        for (const player of this.players){
            player.draw(this.tickSystem.currentTick)
        }
    }

    update(){
        for (const player of this.players){
            player.updateMovement(
                this.level.elements,
                this.level.width,
                this.level.height, 
                (door_id, player_color) => this.level.openDoor(door_id, player_color), 
                () => this.toggleGameState(),
                () => this.finishLevel()
            )
        }
    }

    toggleGameState(){
        this.backgroundColor = this.backgroundColor === "white" ? "black" : "white"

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
