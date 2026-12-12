Very fun challenge to figure out and implement.

The first thing I coded was a function that expanded the rooms, but that immediately proved worthless as the sizes were absurd and there was no way you could exhaustively pathfind through the full map.

It's been said that AoC sometimes relies on making (and usually checking) assumptions about the input. The big one here was that there is always an entrance in the center of each side of every room, even the recursive ones. Also, this is apparently the shortest route for the final goal of getting from the left side to the right side. If this were not true, the problem would be much more complex.

Once my plan was hatched, implementation was pretty smooth. One big catch was that the recursive map crawler couldn't rely on breadth-first, because the next shortest leg of the path isn't necessarily the best. So the "closed" array had to be kept as a unique trail stored in each visited node.

Once I nailed down that recursive crawling, it was a quick hop to iterate it 9 times (yeah, not 8) for the answer. That felt good.
