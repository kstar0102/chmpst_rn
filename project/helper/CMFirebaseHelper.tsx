import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateEmail,
  deleteUser,
  updatePassword,
} from '@react-native-firebase/auth';
import firestore, { Filter } from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import { Timestamp } from '@react-native-firebase/firestore';
import CMGlobal from '../CMGlobal';

const updateUser = (
  userId: string,
  data: { [name: string]: any },
  callback?: Function,
) => {
  firestore()
    .collection('users')
    .doc(userId)
    .update(data)
    .then(() => {
      if (userId == getAuth().currentUser!.uid) {
        CMGlobal.user = { ...CMGlobal.user, ...data };
      }
      callback && callback({ isSuccess: true, value: 'Updated successfully!' });
    })
    .catch(error => {
      callback && callback({ isSuccess: false, value: 'Failed to update.' });
    });
};

const getUser = (userId: string, callback: Function) => {
  firestore()
    .collection('users')
    .doc(userId)
    .get()
    .then(documentSnapshot => {
      if (documentSnapshot.exists()) {
        callback({ isSuccess: true, value: documentSnapshot.data() });
      } else {
        callback({ isSuccess: false, value: 'Can not get user information.' });
      }
    })
    .catch(error => {
      callback({ isSuccess: false, value: 'Failed to load user information.' });
    });
};

const setTeam = (
  teamId: string,
  team: { [name: string]: any },
  callback: Function,
) => {
  firestore()
    .collection('teams')
    .doc(teamId)
    .set(team)
    .then(() => {
      callback({ isSuccess: true });
    })
    .catch(error => {
      callback({ isSuccess: false, value: 'Failed to save team.' });
    });
};

const setEvent = (
  eventId: string,
  event: { [name: string]: any },
  callback: Function,
) => {
  firestore()
    .collection('events')
    .doc(eventId)
    .set(event)
    .then(() => {
      callback({ isSuccess: true, value: 'Added successfully!' });
    })
    .catch(error => {
      callback({ isSuccess: false, value: 'Failed to save event.' });
    });
};

const updateLeague = (
  leagueId: string,
  data: { [name: string]: any },
  callback: Function,
) => {
  firestore()
    .collection('league')
    .doc(leagueId)
    .update(data)
    .then(() => {
      callback({ isSuccess: true, value: 'Updated successfully!' });
    })
    .catch(error => {
      callback({ isSuccess: false, value: 'Failed to update.' });
    });
};

const saveGameStats = (
  gameId: string,
  gameStats: { [name: string]: any },
  callback: Function,
) => {
  firestore()
    .collection('gameStats')
    .doc(gameId)
    .set(gameStats)
    .then(() => {
      callback({ isSuccess: true, value: 'Game stats saved successfully!' });
    })
    .catch(error => {
      callback({ isSuccess: false, value: 'Failed to save game stats.' });
    });
};

export default {
  uploadImage: async (localUri: string, firebaseFilePathAndName: string) => {
    const imageRef = storage().ref(firebaseFilePathAndName);
    await imageRef
      .putFile(localUri, { contentType: 'image/jpg' })
      .catch(error => {
        return { isSuccess: false, value: error };
      });
    const url = await imageRef.getDownloadURL().catch(error => {
      return { isSuccess: false, value: error };
    });
    return { isSuccess: true, value: url };
  },

  register: (email: string, password: string, callback: Function) => {
    createUserWithEmailAndPassword(getAuth(), email, password)
      .then(() => {
        callback({ isSuccess: true, value: getAuth().currentUser });
      })
      .catch(error => {
        let message = '';
        switch (error.code) {
          case 'auth/email-already-in-use': {
            message = 'Email address is already in use.';
            break;
          }
          case 'auth/invalid-email': {
            message = 'Email address is invalid.';
            break;
          }
          default: {
            message = 'You can not register now.';
          }
        }
        callback({ isSuccess: false, value: message });
      });
  },

  login: (email: string, password: string, callback: Function) => {
    signInWithEmailAndPassword(getAuth(), email, password)
      .then(() => {
        getUser(
          getAuth().currentUser!.uid,
          (response: { [name: string]: any }) => {
            if (response.isSuccess) {
              CMGlobal.user = response.value;
              callback({ isSuccess: true, value: getAuth().currentUser });
            } else {
              callback({
                isSuccess: false,
                value: 'Failed to load user information.',
              });
            }
          },
        );
      })
      .catch(error => {
        let message = '';
        switch (error.code) {
          case 'auth/user-not-found': {
            message = 'No account with your email.';
            break;
          }
          case 'auth/wrong-password': {
            message = 'Password is wrong.';
            break;
          }
          default: {
            message = 'You can not login now.';
          }
        }
        callback({ isSuccess: false, value: message });
      });
  },

  forgotPassword: (email: string, callback: Function) => {
    sendPasswordResetEmail(getAuth(), email)
      .then(() => {
        callback({
          isSuccess: true,
          value: 'Password reset link has been sent to your email.',
        });
      })
      .catch(error => {
        console.log(error.code);
        let message = '';
        switch (error.code) {
          case 'auth/user-not-found': {
            message = 'No account with your email.';
            break;
          }
          default: {
            message = 'You can not reset password now.';
          }
        }
        callback({ isSuccess: false, value: message });
      });
  },

  updateUserEmail: (email: string, callback: Function) => {
    updateEmail(getAuth().currentUser!, email)
      .then(() => {
        callback({ isSuccess: true, value: 'Email has been updated.' });
      })
      .catch(error => {
        callback({
          isSuccess: false,
          value: 'Can not update email at the moment.',
        });
      });
  },

  updateUserPassword: (password: string, callback: Function) => {
    updatePassword(getAuth().currentUser!, password)
      .then(() => {
        callback({ isSuccess: true, value: 'Password has been changed.' });
      })
      .catch(error => {
        callback({
          isSuccess: false,
          value: 'Can not change password at the moment.',
        });
      });
  },

  getNewDocumentId: (collectionName: string) => {
    return firestore().collection(collectionName).doc().id;
  },

  setUser: (user: { [name: string]: any }, callback: Function) => {
    firestore()
      .collection('users')
      .doc(user.id)
      .set(user)
      .then(() => {
        CMGlobal.user = user;
        callback({ isSuccess: true });
      })
      .catch(error => {
        callback({
          isSuccess: false,
          value: 'Failed to save user information.',
        });
      });
  },

  updateUser: updateUser,

  getUser: getUser,

  deleteUser: (callback: Function) => {
    updateUser(
      getAuth().currentUser!.uid,
      { deleted: true },
      (response: { [name: string]: any }) => {
        if (response.isSuccess) {
          deleteUser(getAuth().currentUser!)
            .then(() => {
              callback({ isSuccess: true, value: 'User has been deleted.' });
            })
            .catch(error => {
              callback({
                isSuccess: false,
                value: 'Can not delete user at the moment.',
              });
            });
        } else {
          callback({
            isSuccess: false,
            value: 'Can not delete user at the moment.',
          });
        }
      },
    );
  },

  createPlayer: (
    playerId: string,
    data: { [name: string]: any },
    callback?: Function,
  ) => {
    firestore()
      .collection('players')
      .doc(playerId)
      .set(data)
      .then(() => {
        callback &&
          callback({ isSuccess: true, value: 'Created successfully!' });
      })
      .catch(error => {
        callback && callback({ isSuccess: false, value: 'Failed to create.' });
      });
  },

  updatePlayer: (
    playerId: string,
    data: { [name: string]: any },
    callback?: Function,
  ) => {
    firestore()
      .collection('players')
      .doc(playerId)
      .update(data)
      .then(() => {
        callback &&
          callback({ isSuccess: true, value: 'Updated successfully!' });
      })
      .catch(error => {
        callback && callback({ isSuccess: false, value: 'Failed to update.' });
      });
  },

  addPlayerStat: (
    playerStatId: string,
    data: { [name: string]: any },
    callback?: Function,
  ) => {
    firestore()
      .collection('playerStats')
      .doc(playerStatId)
      .set(data)
      .then(() => {
        callback && callback({ isSuccess: true, value: 'Add successfully!' });
      })
      .catch(error => {
        callback && callback({ isSuccess: false, value: 'Failed to add.' });
      });
  },

  updatePlayerStat: (
    playerStatId: string,
    data: { [name: string]: any },
    callback?: Function,
  ) => {
    firestore()
      .collection('playerStats')
      .doc(playerStatId)
      .update(data)
      .then(() => {
        callback &&
          callback({ isSuccess: true, value: 'Updated successfully!' });
      })
      .catch(error => {
        callback && callback({ isSuccess: false, value: 'Failed to update.' });
      });
  },

  setTeam: setTeam,

  updateTeam: (
    teamId: string,
    data: { [name: string]: any },
    callback: Function,
  ) => {
    firestore()
      .collection('teams')
      .doc(teamId)
      .update(data)
      .then(() => {
        callback({ isSuccess: true, value: 'Updated successfully!' });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to update.' });
      });
  },

  getTeam: (userId: string, callback: Function) => {
    firestore()
      .collection('teams')
      .where('coachId', '==', userId)
      .get()
      .then(querySnapshot => {
        if (querySnapshot.empty) {
          const teamId = firestore().collection('teams').doc().id;
          const data = {
            id: teamId,
            coachId: userId,
          };
          setTeam(teamId, data, (response: { [name: string]: any }) => {
            if (response.isSuccess) {
              updateUser(userId, { teamId: teamId });
              callback({ isSuccess: true, value: data });
            } else {
              callback({ isSuccess: false, value: 'Failed to create team.' });
            }
          });
        } else {
          callback({ isSuccess: true, value: querySnapshot.docs[0].data() });
        }
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load team.' });
      });
  },

  setEvent: setEvent,

  updateEvent: (
    eventId: string,
    data: { [name: string]: any },
    callback: Function,
  ) => {
    firestore()
      .collection('events')
      .doc(eventId)
      .update(data)
      .then(() => {
        callback({ isSuccess: true, value: 'Updated successfully!' });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to update.' });
      });
  },

  getEvents: (teamId: string, callback: Function) => {
    firestore()
      .collection('events')
      .where('teamId', '==', teamId)
      .get()
      .then(querySnapshot => {
        const items: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          items.push(documentSnapshot.data());
        });
        callback({ isSuccess: true, value: items });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load events.' });
      });
  },

  getUpcomingEvents: (teamId: string, callback: Function) => {
    firestore()
      .collection('events')
      .where(
        Filter.and(
          Filter('teamId', '==', teamId),
          Filter('dateTime', '>=', Timestamp.fromDate(new Date())),
        ),
      )
      .get()
      .then(querySnapshot => {
        const items: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          items.push(documentSnapshot.data());
        });
        callback({ isSuccess: true, value: items });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load events.' });
      });
  },

  createLeague: (
    leagueId: string,
    league: { [name: string]: any },
    callback: Function,
  ) => {
    firestore()
      .collection('league')
      .doc(leagueId)
      .set(league)
      .then(() => {
        callback({ isSuccess: true, value: 'Created league successfully!' });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to save team.' });
      });
  },

  updateLeague: updateLeague,

  getLeague: (leagueId: string, callback: Function) => {
    firestore()
      .collection('league')
      .doc(leagueId)
      .get()
      .then(documentSnapshot => {
        if (documentSnapshot.exists()) {
          callback({ isSuccess: true, value: documentSnapshot.data() });
        } else {
          callback({ isSuccess: false, value: 'League not found.' });
        }
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load league.' });
      });
  },

  getLeagues: (teamId: string, callback: Function) => {
    firestore()
      .collection('league')
      .where('teamsId', 'array-contains', teamId)
      .get()
      .then(querySnapshot => {
        const leagues: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          leagues.push(documentSnapshot.data());
        });
        callback({ isSuccess: true, value: leagues });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load leagues.' });
      });
  },

  joinLeagues: (inviteId: string, teamId: string, callback: Function) => {
    firestore()
      .collection('league')
      .where('inviteId', '==', inviteId)
      .get()
      .then(querySnapshot => {
        if (querySnapshot.empty) {
          callback({
            isSuccess: false,
            value: 'No league found with the invite code.',
          });
        } else {
          let joined = 0;
          let failed = 0;
          querySnapshot.forEach(documentSnapshot => {
            const league = documentSnapshot.data();
            let teamsId = league.teamsId ?? [];
            if (
              teamsId.indexOf(teamId) < 0 &&
              teamsId.length < league.maxTeamSize
            ) {
              teamsId = teamsId.concat(teamId);
              updateLeague(
                league.id,
                { teamsId: teamsId },
                (response: { [name: string]: any }) => {
                  if (response.isSuccess) {
                    joined++;
                  } else {
                    failed++;
                  }
                  if (joined + failed == querySnapshot.size) {
                    if (joined > 0) {
                      callback({
                        isSuccess: true,
                        value: `Joined ${joined} league${
                          joined >= 2 ? 's' : ''
                        } successfully!`,
                      });
                    } else {
                      callback({
                        isSuccess: false,
                        value: 'Failed to join league.',
                      });
                    }
                  }
                },
              );
            }
          });
        }
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to join league.' });
      });
  },

  getTeams: (teamsId: string[], callback: Function) => {
    firestore()
      .collection('teams')
      .where('id', 'in', teamsId)
      .get()
      .then(querySnapshot => {
        const teams: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          teams.push(documentSnapshot.data());
        });
        callback({ isSuccess: true, value: teams });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load teams.' });
      });
  },

  getMatch: (matchId: string, callback: Function) => {
    firestore()
      .collection('matches')
      .doc(matchId)
      .get()
      .then(documentSnapshot => {
        if (documentSnapshot.exists()) {
          callback({ isSuccess: true, value: documentSnapshot.data() });
        } else {
          callback({ isSuccess: false, value: 'Match not found.' });
        }
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load match.' });
      });
  },

  getMatches: (leagueId: string, callback: Function) => {
    firestore()
      .collection('matches')
      .where('leagueId', '==', leagueId)
      .get()
      .then(querySnapshot => {
        const matches: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          matches.push(documentSnapshot.data());
        });
        callback({ isSuccess: true, value: matches });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load matches.' });
      });
  },

  getMatchesOfLeagues: (leagueIds: string[], callback: Function) => {
    firestore()
      .collection('matches')
      .where('leagueId', 'in', leagueIds)
      .get()
      .then(querySnapshot => {
        const matches: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          matches.push(documentSnapshot.data());
        });
        callback({ isSuccess: true, value: matches });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load matches.' });
      });
  },

  getUpcomingMatchesOfLeagues: (leagueIds: string[], callback: Function) => {
    firestore()
      .collection('matches')
      .where(
        Filter.and(
          Filter('leagueId', 'in', leagueIds),
          Filter('dateTime', '>=', Timestamp.fromDate(new Date())),
        ),
      )
      .get()
      .then(querySnapshot => {
        const matches: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          matches.push(documentSnapshot.data());
        });
        callback({ isSuccess: true, value: matches });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load matches.' });
      });
  },

  getAllMatchesWithScores: (callback: Function) => {
    // Firestore doesn't support != null queries directly, so we get all matches and filter
    firestore()
      .collection('matches')
      .orderBy('dateTime', 'desc')
      .limit(100)
      .get()
      .then(querySnapshot => {
        const matches: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          const matchData = documentSnapshot.data();
          // Only include matches that have both scores set (not null/undefined and > 0 or any number)
          if (
            (matchData.teamAScore !== null &&
              matchData.teamAScore !== undefined &&
              typeof matchData.teamAScore === 'number') &&
            (matchData.teamBScore !== null &&
              matchData.teamBScore !== undefined &&
              typeof matchData.teamBScore === 'number')
          ) {
            matches.push(matchData);
          }
        });
        callback({ isSuccess: true, value: matches.slice(0, 50) });
      })
      .catch(error => {
        // If orderBy fails (might need index), try without it
        firestore()
          .collection('matches')
          .get()
          .then(querySnapshot => {
            const matches: { [name: string]: any }[] = [];
            querySnapshot.forEach(documentSnapshot => {
              const matchData = documentSnapshot.data();
              if (
                (matchData.teamAScore !== null &&
                  matchData.teamAScore !== undefined &&
                  typeof matchData.teamAScore === 'number') &&
                (matchData.teamBScore !== null &&
                  matchData.teamBScore !== undefined &&
                  typeof matchData.teamBScore === 'number')
              ) {
                matches.push(matchData);
              }
            });
            // Sort by dateTime descending
            matches.sort((a, b) => {
              const dateA = a.dateTime?.toDate?.() || new Date(0);
              const dateB = b.dateTime?.toDate?.() || new Date(0);
              return dateB.getTime() - dateA.getTime();
            });
            callback({ isSuccess: true, value: matches.slice(0, 50) });
          })
          .catch(error2 => {
            callback({
              isSuccess: false,
              value: 'Failed to load matches with scores.',
            });
          });
      });
  },

  getPlayer: (playerId: string, callback: Function) => {
    firestore()
      .collection('players')
      .doc(playerId)
      .get()
      .then(documentSnapshot => {
        callback({ isSuccess: true, value: documentSnapshot.data() });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load player.' });
      });
  },

  getPlayers: (teamsId: string[], callback: Function) => {
    firestore()
      .collection('players')
      .where('teamId', 'in', teamsId)
      .get()
      .then(querySnapshot => {
        const players: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          if (!documentSnapshot.data().deleted) {
            players.push(documentSnapshot.data());
          }
        });
        callback({ isSuccess: true, value: players });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load players.' });
      });
  },

  getPlayerStats: (leagueId: string, callback: Function) => {
    firestore()
      .collection('playerStats')
      .where('leagueId', '==', leagueId)
      .get()
      .then(querySnapshot => {
        const playerStats: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          playerStats.push(documentSnapshot.data());
        });
        callback({ isSuccess: true, value: playerStats });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load standings.' });
      });
  },

  getPlayerStatsByPlayerId: (playerId: string, callback: Function) => {
    firestore()
      .collection('playerStats')
      .where('playerId', '==', playerId)
      .get()
      .then(querySnapshot => {
        const playerStats: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          playerStats.push(documentSnapshot.data());
        });
        callback({ isSuccess: true, value: playerStats });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load player stats.' });
      });
  },

  getLastThreeGamesStats: (playerId: string, callback: Function) => {
    firestore()
      .collection('playerStats')
      .where('playerId', '==', playerId)
      .orderBy('dayTime', 'desc')
      .limit(3)
      .get()
      .then(querySnapshot => {
        const games: { [name: string]: any }[] = [];
        querySnapshot.forEach(documentSnapshot => {
          games.push(documentSnapshot.data());
        });
        callback({ isSuccess: true, value: games });
      })
      .catch(error => {
        // If orderBy fails, try without it and sort manually
        firestore()
          .collection('playerStats')
          .where('playerId', '==', playerId)
          .get()
          .then(querySnapshot => {
            const games: { [name: string]: any }[] = [];
            querySnapshot.forEach(documentSnapshot => {
              games.push(documentSnapshot.data());
            });
            // Sort by dayTime descending
            games.sort((a, b) => {
              const dateA = a.dayTime?.toDate?.() || new Date(0);
              const dateB = b.dayTime?.toDate?.() || new Date(0);
              return dateB.getTime() - dateA.getTime();
            });
            callback({ isSuccess: true, value: games.slice(0, 3) });
          })
          .catch(error2 => {
            callback({
              isSuccess: false,
              value: 'Failed to load last games stats.',
            });
          });
      });
  },

  getPlayerSeasonStats: (playerId: string, callback: Function) => {
    firestore()
      .collection('playerStats')
      .where('playerId', '==', playerId)
      .get()
      .then(querySnapshot => {
        let totalPoints = 0;
        let totalAssists = 0;
        let totalRebounds = 0;
        let totalBlocks = 0;
        let totalSteals = 0;
        let totalTurnovers = 0;
        let gameCount = 0;

        querySnapshot.forEach(documentSnapshot => {
          const stat = documentSnapshot.data();
          totalPoints += stat.pointsPerGame || stat.points || 0;
          totalAssists += stat.assists || 0;
          totalRebounds += stat.rebounds || 0;
          totalBlocks += stat.blocks || 0;
          totalSteals += stat.steals || 0;
          totalTurnovers += stat.turnovers || 0;
          gameCount += 1;
        });

        const seasonStats = {
          points: totalPoints,
          assists: totalAssists,
          rebounds: totalRebounds,
          blocks: totalBlocks,
          steals: totalSteals,
          turnovers: totalTurnovers,
          gamesPlayed: gameCount,
          pointsPerGame: gameCount > 0 ? (totalPoints / gameCount).toFixed(1) : 0,
          assistsPerGame: gameCount > 0 ? (totalAssists / gameCount).toFixed(1) : 0,
          reboundsPerGame: gameCount > 0 ? (totalRebounds / gameCount).toFixed(1) : 0,
        };

        callback({ isSuccess: true, value: seasonStats });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load season stats.' });
      });
  },

  getTopPlayers: (
    limit: number,
    timeframe: 'week' | 'month' | 'season',
    callback: Function,
  ) => {
    const normalizedTimeframe =
      timeframe && typeof timeframe === 'string'
        ? (timeframe.toLowerCase() as 'week' | 'month' | 'season')
        : 'season';

    const now = new Date();
    const endDate = now;
    let startDate: Date | null = null;

    if (normalizedTimeframe === 'week') {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - 7);
      startDate = start;
    } else if (normalizedTimeframe === 'month') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    firestore()
      .collection('playerStats')
      .get()
      .then(querySnapshot => {
        const playerStatsMap: { [playerId: string]: any } = {};

        querySnapshot.forEach(documentSnapshot => {
          const stat = documentSnapshot.data();
          const playerId = stat.playerId;
          if (!playerId) {
            return;
          }

          const statDate =
            stat.dayTime?.toDate?.() ||
            (stat.dayTime instanceof Date ? stat.dayTime : null);

          if (normalizedTimeframe !== 'season') {
            if (!statDate) {
              return;
            }

            if (startDate && statDate < startDate) {
              return;
            }

            if (statDate > endDate) {
              return;
            }
          }

          const statPoints =
            typeof stat.points === 'number'
              ? stat.points
              : typeof stat.pointsPerGame === 'number'
              ? stat.pointsPerGame
              : 0;
          const statAssists = stat.assists || 0;
          const statRebounds = stat.rebounds || 0;
          const statBlocks = stat.blocks || 0;
          const statSteals = stat.steals || 0;

          if (normalizedTimeframe === 'week') {
            const existingBest = playerStatsMap[playerId];
            if (!existingBest || statPoints > (existingBest.points || 0)) {
              playerStatsMap[playerId] = {
                playerId: playerId,
                teamId: stat.teamId,
                leagueId: stat.leagueId,
                points: statPoints,
                assists: statAssists,
                rebounds: statRebounds,
                blocks: statBlocks,
                steals: statSteals,
                player: null,
              };
            }
            return;
          }

          if (!playerStatsMap[playerId]) {
            playerStatsMap[playerId] = {
              playerId: playerId,
              teamId: stat.teamId,
              leagueId: stat.leagueId,
              totalPoints: 0,
              totalAssists: 0,
              totalRebounds: 0,
              totalBlocks: 0,
              totalSteals: 0,
              games: 0,
            };
          }
          const aggregate = playerStatsMap[playerId];
          aggregate.totalPoints += statPoints;
          aggregate.totalAssists += statAssists;
          aggregate.totalRebounds += statRebounds;
          aggregate.totalBlocks += statBlocks;
          aggregate.totalSteals += statSteals;
          aggregate.games += 1;
          if (!aggregate.teamId && stat.teamId) {
            aggregate.teamId = stat.teamId;
          }
        });

        const toAverage = (total: number, games: number) =>
          games > 0 ? parseFloat((total / games).toFixed(1)) : 0;

        let playerStatsArray: { [name: string]: any }[] = [];

        if (normalizedTimeframe === 'week') {
          playerStatsArray = Object.values(playerStatsMap);
        } else {
          playerStatsArray = Object.values(playerStatsMap)
            .map(stat => {
              if (!stat.games) {
                return null;
              }

              return {
                playerId: stat.playerId,
                teamId: stat.teamId,
                leagueId: stat.leagueId,
                points: toAverage(stat.totalPoints || 0, stat.games),
                assists: toAverage(stat.totalAssists || 0, stat.games),
                rebounds: toAverage(stat.totalRebounds || 0, stat.games),
                blocks: toAverage(stat.totalBlocks || 0, stat.games),
                steals: toAverage(stat.totalSteals || 0, stat.games),
                player: null,
              };
            })
            .filter(item => item !== null) as { [name: string]: any }[];
        }

        playerStatsArray.sort((a, b) => {
          const pointsA = typeof a.points === 'number' ? a.points : 0;
          const pointsB = typeof b.points === 'number' ? b.points : 0;
          return pointsB - pointsA;
        });

        const topPlayers = playerStatsArray.slice(0, limit);

        // Load player data for each
        const playerIds = topPlayers.map(p => p.playerId);
        if (playerIds.length === 0) {
          callback({ isSuccess: true, value: [] });
          return;
        }

        // Load all players and filter by IDs
        firestore()
          .collection('players')
          .get()
          .then(playersSnapshot => {
            const playersMap: { [id: string]: any } = {};
            playersSnapshot.forEach(doc => {
              const player = doc.data();
              // Use doc.id as the primary key, but also check player.id if it exists
              const playerId = player.id || doc.id;
              if (playerIds.includes(playerId) || playerIds.includes(doc.id)) {
                // Ensure player object has an id field
                const playerWithId = { ...player, id: playerId };
                playersMap[playerId] = playerWithId;
                // Also map by doc.id in case it's different
                if (doc.id !== playerId) {
                  playersMap[doc.id] = playerWithId;
                }
              }
            });

            // Attach player data to stats and use player's teamId
            const result = topPlayers.map(stat => {
              let player = playersMap[stat.playerId] || null;
              
              // If player data is missing, create a minimal player object with just the id
              // so navigation can still work
              if (!player && stat.playerId) {
                player = { id: stat.playerId };
              }
              
              return {
                ...stat,
                player: player,
                // Use player's teamId if available, otherwise use stat's teamId
                teamId: player?.teamId || stat.teamId,
              };
            });

            callback({ isSuccess: true, value: result });
          })
          .catch(error => {
            callback({ isSuccess: false, value: 'Failed to load players.' });
          });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load top players.' });
      });
  },

  getPromoCodes: (code: string, callback: Function) => {
    // First check if the promo code exists at all (regardless of usedBy status)
    firestore()
      .collection('promoCodes')
      .where('code', '==', code)
      .get()
      .then(querySnapshot => {
        if (querySnapshot.empty) {
          // Code doesn't exist in database
          callback({ isSuccess: false, value: 'Promo code does not exist.' });
        } else {
          // Code exists, now check if it's unused
          const unusedPromoCodes = querySnapshot.docs.filter(
            doc => !doc.data().usedBy || doc.data().usedBy === ''
          );
          
          if (unusedPromoCodes.length === 0) {
            // Code exists but has already been used
            callback({ isSuccess: false, value: 'Promo code has already been used.' });
          } else {
            // Code exists and is unused
            const promoCodes: { [name: string]: any }[] = [];
            unusedPromoCodes.forEach(documentSnapshot => {
              const promoData = documentSnapshot.data();
              promoData.id = documentSnapshot.id;
              promoCodes.push(promoData);
            });
            callback({ isSuccess: true, value: promoCodes });
          }
        }
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to load promo codes.' });
      });
  },

  createPromoCode: (
    promoCodeId: string,
    code: string,
    callback?: Function,
  ) => {
    // Check if code already exists
    firestore()
      .collection('promoCodes')
      .where('code', '==', code)
      .get()
      .then(querySnapshot => {
        if (!querySnapshot.empty) {
          callback &&
            callback({
              isSuccess: false,
              value: 'Promo code already exists.',
            });
          return;
        }

        // Create new promo code
        const promoData = {
          code: code,
          usedBy: '',
          createdAt: Timestamp.now(),
        };

        firestore()
          .collection('promoCodes')
          .doc(promoCodeId)
          .set(promoData)
          .then(() => {
            callback &&
              callback({
                isSuccess: true,
                value: 'Promo code created successfully!',
              });
          })
          .catch(error => {
            callback &&
              callback({
                isSuccess: false,
                value: 'Failed to create promo code.',
              });
          });
      })
      .catch(error => {
        callback &&
          callback({ isSuccess: false, value: 'Failed to create promo code.' });
      });
  },

  updatePromoCode: (
    id: string,
    data: { [name: string]: any },
    callback?: Function,
  ) => {
    firestore()
      .collection('promoCodes')
      .doc(id)
      .update(data)
      .then(() => {
        callback &&
          callback({ isSuccess: true, value: 'Updated successfully!' });
      })
      .catch(error => {
        callback && callback({ isSuccess: false, value: 'Failed to update.' });
      });
  },

  setMatch: (
    matchId: string,
    match: { [name: string]: any },
    callback: Function,
  ) => {
    firestore()
      .collection('matches')
      .doc(matchId)
      .set(match)
      .then(() => {
        callback({ isSuccess: true, value: 'Match created successfully!' });
      })
      .catch(error => {
        callback({ isSuccess: false, value: 'Failed to create match.' });
      });
  },

  updateMatch: (
    matchId: string,
    updates: { [name: string]: any },
    callback?: Function,
  ) => {
    firestore()
      .collection('matches')
      .doc(matchId)
      .update(updates)
      .then(() => {
        callback &&
          callback({ isSuccess: true, value: 'Match updated successfully!' });
      })
      .catch(error => {
        callback &&
          callback({ isSuccess: false, value: 'Failed to update match.' });
      });
  },

  saveGameStats: saveGameStats,
};
