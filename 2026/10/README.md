Finally nailed this one down!

Several failed optimization attempts, until I finally found a very simple one that really did the trick (well, it still takes ~~23 seconds~~ (~~6~~ after improving the A\* heuristic (3 after tweaking the weights!))). The cache was still important, but computing that score map and checking the best possible path length against it was a very good way to trim down possibilities.

I hit a snag though because one of my earliest optimizations had a flaw that only showed up in 2 of the regions in my input and none of the example regions. Still not completely sure why.
