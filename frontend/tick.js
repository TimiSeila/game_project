/*
Javascript source file that handles the game's tick loop
By @SaintHelios
*/

'use strict';

export class Tick{
    constructor(tickRate = 64) {
        this.tickRate = tickRate;
        this.currentTick = 0;
        this.callbacks = []; // Stores functions
        this.tickTime = 1000 / this.tickRate; // Example; 1000 (1000 = 1s) / 64 = 15ms, so the tick() method runs every 15ms
        this.interval = null;
        this.start();
    }

    onTick(callback){
        this.callbacks.push(callback)
    }

    offTick(callback){
        const index = this.callbacks.indexOf(callback);
        if (index > -1){
            this.callbacks.splice(index, 1);
        }
    }

    executeAfter(ticks, callback){
      const tickSystem = this;

        let count = 0;
        const wait = function(){
            if(count >= ticks){
                tickSystem.offTick(wait);

                callback();

                return;
            }

            count++;
        };
        this.onTick(wait);
    }

    tick(){
        const callbacks = this.callbacks.slice(0); // this is a cheap way of duplicating an array
        callbacks.forEach((callback) => {
            callback();
        });

        this.currentTick++;
        if (this.currentTick + 1 > this.tickRate){
            this.currentTick = 0;
        }
    }

    start(){
        if (this.interval){
            return;
        }

        // Runs the tick() method at 15ms intervals
        this.interval = setInterval(() => {
            this.tick();
        }, this.tickTime);
    }

     stop(){
        if (!this.interval){
            return;
        }

        clearInterval(this.interval);

        this.interval = null;
    }

}
